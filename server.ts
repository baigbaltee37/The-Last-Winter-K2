import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type {
  AuthUser,
  OverviewPayload,
  ReportPriority,
  ReportStatus,
} from './src/types.ts';
import {
  createOptionalAuth,
  createRequireAuth,
  hashPassword,
  isEnvAdminPasscodeConfigured,
  requireAdmin,
  signAuthToken,
  verifyEnvAdminPasscode,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  getAdminOverview,
  getCampusStats,
  getDepartmentStats,
  getIssueTrends,
  getReportById,
  getStudentDashboard,
  initDatabase,
  listDepartments,
  listReports,
} from './server/db.ts';
import {
  ensureUploadsDir,
  handleServeUpload,
  validateAndSaveBase64Image,
} from './server/uploads.ts';

const PORT = Number(process.env.PORT || 3000);
const VALID_PRIORITIES: ReportPriority[] = ['Low', 'Medium', 'High'];
const VALID_STATUSES: ReportStatus[] = [
  'Submitted',
  'Under Review',
  'In Progress',
  'Resolved',
  'Rejected',
];

async function bootstrap() {
  ensureUploadsDir();
  const db = initDatabase();

  const optionalAuth = createOptionalAuth(db);
  const requireAuth = createRequireAuth(db);

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // Health probe
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'campus-pulse' });
  });

  // Public overview payload (live SQL statistics + department overview + recent reports)
  app.get('/api/overview', optionalAuth, (req: AuthenticatedRequest, res) => {
    const payload: OverviewPayload = {
      stats: getCampusStats(db),
      departmentStats: getDepartmentStats(db),
      recentReports: listReports(db, { limit: 6, viewer: req.authUser }),
      trends: getIssueTrends(db),
    };
    res.json(payload);
  });

  app.get('/api/departments', (_req, res) => {
    res.json({ departments: listDepartments(db) });
  });

  // Safe uploaded image serving
  app.get('/api/uploads/:filename', handleServeUpload);

  // Auth status & current session
  app.get('/api/auth/admin-status', (_req, res) => {
    const row = db
      .prepare("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'")
      .get() as { cnt: number };
    res.json({
      hasClaimedAdmin: row.cnt > 0,
      envPasscodeConfigured: isEnvAdminPasscodeConfigured(),
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.authUser });
  });

  // Student registration (always assigns role = 'student')
  app.post('/api/auth/register', async (req, res) => {
    try {
      const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
      const email =
        typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const studentId =
        typeof req.body?.studentId === 'string' ? req.body.studentId.trim() : '';
      const departmentName =
        typeof req.body?.departmentName === 'string' ? req.body.departmentName.trim() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (fullName.length < 2 || fullName.length > 80) {
        res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
        res.status(400).json({ error: 'Please enter a valid university email address.' });
        return;
      }
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
        return;
      }

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        res.status(409).json({ error: 'An account with this email is already registered.' });
        return;
      }

      const passwordHash = await hashPassword(password);
      const now = new Date().toISOString();

      const result = db
        .prepare(
          `INSERT INTO users (full_name, email, student_id, department_name, password_hash, role, is_active, created_at)
           VALUES (?, ?, ?, ?, ?, 'student', 1, ?)`
        )
        .run(
          fullName,
          email,
          studentId ? studentId.slice(0, 40) : null,
          departmentName ? departmentName.slice(0, 60) : null,
          passwordHash,
          now
        );

      const userId = Number(result.lastInsertRowid);
      const user: AuthUser = {
        id: userId,
        fullName,
        email,
        studentId: studentId ? studentId.slice(0, 40) : null,
        departmentName: departmentName ? departmentName.slice(0, 60) : null,
        role: 'student',
        isActive: true,
        createdAt: now,
      };

      const token = signAuthToken(userId, 'student');
      res.status(201).json({ user, token });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Unable to complete registration right now.' });
    }
  });

  // Standard email + password login (student or claimed admin)
  app.post('/api/auth/login', async (req, res) => {
    try {
      const email =
        typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const row = db
        .prepare(
          `SELECT id, full_name, email, student_id, department_name, password_hash, role, is_active, created_at
           FROM users
           WHERE email = ?`
        )
        .get(email) as
        | {
            id: number;
            full_name: string;
            email: string;
            student_id: string | null;
            department_name: string | null;
            password_hash: string;
            role: 'student' | 'admin';
            is_active: number;
            created_at: string;
          }
        | undefined;

      if (!row || !(await verifyPassword(password, row.password_hash))) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      if (row.is_active !== 1) {
        res.status(403).json({ error: 'This account has been suspended by an administrator.' });
        return;
      }

      const user: AuthUser = {
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        studentId: row.student_id,
        departmentName: row.department_name,
        role: row.role,
        isActive: true,
        createdAt: row.created_at,
      };

      const token = signAuthToken(user.id, user.role);
      res.json({ user, token });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Unable to sign in right now.' });
    }
  });

  // One-time first-run administrator claim (only active when ADMIN_PASSCODE is unset AND no admin exists yet)
  app.post('/api/auth/admin-claim', async (req, res) => {
    try {
      if (isEnvAdminPasscodeConfigured()) {
        res.status(403).json({
          error: 'An administrator passcode is configured in environment settings. Use Admin Passcode Sign In.',
        });
        return;
      }

      const adminExists = db
        .prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1")
        .get();
      if (adminExists) {
        res.status(409).json({
          error: 'An administrator account has already been claimed. Please sign in with your credentials.',
        });
        return;
      }

      const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
      const email =
        typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (fullName.length < 2 || fullName.length > 80) {
        res.status(400).json({ error: 'Administrator name must be between 2 and 80 characters.' });
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Please provide a valid administrator email.' });
        return;
      }
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({ error: 'Administrator password must be at least 8 characters.' });
        return;
      }

      const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existingEmail) {
        res.status(409).json({ error: 'Email is already registered to another account.' });
        return;
      }

      const passwordHash = await hashPassword(password);
      const now = new Date().toISOString();

      const result = db
        .prepare(
          `INSERT INTO users (full_name, email, student_id, department_name, password_hash, role, is_active, created_at)
           VALUES (?, ?, 'NUTECH-ADMIN', 'Campus Administration', ?, 'admin', 1, ?)`
        )
        .run(fullName, email, passwordHash, now);

      const userId = Number(result.lastInsertRowid);
      const user: AuthUser = {
        id: userId,
        fullName,
        email,
        studentId: 'NUTECH-ADMIN',
        departmentName: 'Campus Administration',
        role: 'admin',
        isActive: true,
        createdAt: now,
      };

      const token = signAuthToken(userId, 'admin');
      res.status(201).json({ user, token });
    } catch (error) {
      console.error('Admin claim error:', error);
      res.status(500).json({ error: 'Unable to complete administrator setup.' });
    }
  });

  // Server-verified ADMIN_PASSCODE sign in (overrides fallback when ADMIN_PASSCODE env var is configured)
  app.post('/api/auth/admin-passcode', async (req, res) => {
    try {
      if (!isEnvAdminPasscodeConfigured()) {
        res.status(400).json({ error: 'Environment admin passcode is not configured.' });
        return;
      }
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
      const email =
        typeof req.body?.email === 'string' && req.body.email.trim()
          ? req.body.email.trim().toLowerCase()
          : 'admin@nutech.edu.pk';
      const fullName =
        typeof req.body?.fullName === 'string' && req.body.fullName.trim()
          ? req.body.fullName.trim()
          : 'Campus Administrator';

      if (!verifyEnvAdminPasscode(passcode)) {
        res.status(401).json({ error: 'Invalid administrator passcode.' });
        return;
      }

      let row = db
        .prepare(
          `SELECT id, full_name, email, student_id, department_name, role, is_active, created_at
           FROM users WHERE email = ?`
        )
        .get(email) as
        | {
            id: number;
            full_name: string;
            email: string;
            student_id: string | null;
            department_name: string | null;
            role: 'student' | 'admin';
            is_active: number;
            created_at: string;
          }
        | undefined;

      if (!row) {
        const now = new Date().toISOString();
        const placeholderHash = await hashPassword(passcode);
        const inserted = db
          .prepare(
            `INSERT INTO users (full_name, email, student_id, department_name, password_hash, role, is_active, created_at)
             VALUES (?, ?, 'NUTECH-ADMIN', 'Campus Administration', ?, 'admin', 1, ?)`
          )
          .run(fullName, email, placeholderHash, now);
        row = {
          id: Number(inserted.lastInsertRowid),
          full_name: fullName,
          email,
          student_id: 'NUTECH-ADMIN',
          department_name: 'Campus Administration',
          role: 'admin',
          is_active: 1,
          created_at: now,
        };
      } else if (row.role !== 'admin') {
        db.prepare("UPDATE users SET role = 'admin', is_active = 1 WHERE id = ?").run(row.id);
        row.role = 'admin';
        row.is_active = 1;
      }

      const user: AuthUser = {
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        studentId: row.student_id,
        departmentName: row.department_name,
        role: 'admin',
        isActive: true,
        createdAt: row.created_at,
      };
      const token = signAuthToken(user.id, 'admin');
      res.json({ user, token });
    } catch (error) {
      console.error('Admin passcode login error:', error);
      res.status(500).json({ error: 'Administrator sign-in failed.' });
    }
  });

  // Reports Explorer & Detail
  app.get('/api/reports', optionalAuth, (req: AuthenticatedRequest, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const departmentId = req.query.departmentId ? Number(req.query.departmentId) : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const priority = typeof req.query.priority === 'string' ? req.query.priority : undefined;
    const sourceRaw = typeof req.query.source === 'string' ? req.query.source : 'all';
    const source =
      sourceRaw === 'live' || sourceRaw === 'demo' ? sourceRaw : 'all';

    const reports = listReports(db, {
      search,
      departmentId: Number.isFinite(departmentId) ? departmentId : undefined,
      status,
      priority,
      source,
      viewer: req.authUser,
    });
    res.json({ reports });
  });

  app.get('/api/reports/:id', optionalAuth, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid report identifier.' });
      return;
    }
    const report = getReportById(db, id, req.authUser);
    if (!report) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    res.json({ report });
  });

  // Submit new report (authenticated)
  app.post('/api/reports', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const user = req.authUser!;
      const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
      const description =
        typeof req.body?.description === 'string' ? req.body.description.trim() : '';
      const location = typeof req.body?.location === 'string' ? req.body.location.trim() : '';
      const departmentId = Number(req.body?.departmentId);
      const priority = req.body?.priority as ReportPriority;
      const isAnonymous = Boolean(req.body?.isAnonymous);

      if (title.length < 5 || title.length > 140) {
        res.status(400).json({ error: 'Issue title must be between 5 and 140 characters.' });
        return;
      }
      if (description.length < 15 || description.length > 2500) {
        res.status(400).json({ error: 'Description must be between 15 and 2,500 characters.' });
        return;
      }
      if (location.length < 3 || location.length > 140) {
        res.status(400).json({ error: 'Location must be between 3 and 140 characters.' });
        return;
      }
      if (!Number.isInteger(departmentId) || departmentId <= 0) {
        res.status(400).json({ error: 'Please select a valid campus department.' });
        return;
      }
      const deptExists = db
        .prepare('SELECT id, name FROM departments WHERE id = ? AND is_active = 1')
        .get(departmentId) as { id: number; name: string } | undefined;
      if (!deptExists) {
        res.status(400).json({ error: 'Selected department does not exist.' });
        return;
      }
      if (!VALID_PRIORITIES.includes(priority)) {
        res.status(400).json({ error: 'Priority must be Low, Medium, or High.' });
        return;
      }

      let savedUpload: ReturnType<typeof validateAndSaveBase64Image> | null = null;
      if (req.body?.imageData) {
        if (
          typeof req.body.imageData !== 'string' ||
          typeof req.body.imageMime !== 'string'
        ) {
          res.status(400).json({ error: 'Invalid image attachment payload.' });
          return;
        }
        try {
          savedUpload = validateAndSaveBase64Image({
            imageData: req.body.imageData,
            imageMime: req.body.imageMime,
            imageName: typeof req.body.imageName === 'string' ? req.body.imageName : 'attachment',
          });
        } catch (uploadErr) {
          res.status(400).json({
            error:
              uploadErr instanceof Error ? uploadErr.message : 'Image attachment validation failed.',
          });
          return;
        }
      }

      const now = new Date().toISOString();
      const seqRow = db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS nextId FROM reports').get() as {
        nextId: number;
      };
      const referenceCode = `CP-${new Date().getUTCFullYear()}-${String(1000 + seqRow.nextId)}`;

      const inserted = db
        .prepare(
          `INSERT INTO reports (
             reference_code, user_id, department_id, title, description, location,
             priority, status, is_anonymous, is_demo, created_at, updated_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Submitted', ?, 0, ?, ?)`
        )
        .run(
          referenceCode,
          user.id,
          departmentId,
          title,
          description,
          location,
          priority,
          isAnonymous ? 1 : 0,
          now,
          now
        );

      const reportId = Number(inserted.lastInsertRowid);

      if (savedUpload) {
        db.prepare(
          `INSERT INTO report_images (report_id, file_name, file_path, mime_type, size_bytes, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        ).run(
          reportId,
          savedUpload.originalName,
          savedUpload.urlPath,
          savedUpload.mimeType,
          savedUpload.sizeBytes,
          now
        );
      }

      db.prepare(
        `INSERT INTO notifications (user_id, report_id, title, message, is_read, created_at)
         VALUES (?, ?, ?, ?, 0, ?)`
      ).run(
        user.id,
        reportId,
        `Report ${referenceCode} Submitted`,
        `Your ${deptExists.name} issue "${title}" has been logged for administrative review.`,
        now
      );

      const created = getReportById(db, reportId, user);
      res.status(201).json({ report: created });
    } catch (error) {
      console.error('Create report error:', error);
      res.status(500).json({ error: 'Unable to submit report right now.' });
    }
  });

  // Vote / support issue (prevents duplicate votes per account via UNIQUE constraint)
  app.post('/api/reports/:id/vote', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const reportId = Number(req.params.id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      res.status(400).json({ error: 'Invalid report identifier.' });
      return;
    }

    const reportExists = db.prepare('SELECT id FROM reports WHERE id = ?').get(reportId);
    if (!reportExists) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    const existingVote = db
      .prepare('SELECT id FROM votes WHERE report_id = ? AND user_id = ?')
      .get(reportId, user.id);

    if (existingVote) {
      res.status(409).json({ error: 'You have already supported this report.' });
      return;
    }

    db.prepare('INSERT INTO votes (report_id, user_id, created_at) VALUES (?, ?, ?)').run(
      reportId,
      user.id,
      new Date().toISOString()
    );

    const updated = getReportById(db, reportId, user);
    res.json({ report: updated });
  });

  app.delete('/api/reports/:id/vote', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const reportId = Number(req.params.id);
    if (!Number.isInteger(reportId) || reportId <= 0) {
      res.status(400).json({ error: 'Invalid report identifier.' });
      return;
    }

    db.prepare('DELETE FROM votes WHERE report_id = ? AND user_id = ?').run(reportId, user.id);
    const updated = getReportById(db, reportId, user);
    if (!updated) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    res.json({ report: updated });
  });

  // Student dashboard & notifications
  app.get('/api/student/dashboard', requireAuth, (req: AuthenticatedRequest, res) => {
    const payload = getStudentDashboard(db, req.authUser!);
    res.json(payload);
  });

  app.post('/api/notifications/read-all', requireAuth, (req: AuthenticatedRequest, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.authUser!.id);
    res.json({ ok: true });
  });

  app.post('/api/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid notification identifier.' });
      return;
    }
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(
      id,
      req.authUser!.id
    );
    res.json({ ok: true });
  });

  // Admin routes (strictly protected by requireAuth + requireAdmin)
  app.get('/api/admin/overview', requireAuth, requireAdmin, (_req, res) => {
    res.json(getAdminOverview(db));
  });

  app.get('/api/admin/reports', requireAuth, requireAdmin, (req: AuthenticatedRequest, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const departmentId = req.query.departmentId ? Number(req.query.departmentId) : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const priority = typeof req.query.priority === 'string' ? req.query.priority : undefined;

    const reports = listReports(db, {
      search,
      departmentId: Number.isFinite(departmentId) ? departmentId : undefined,
      status,
      priority,
      source: 'all',
      viewer: req.authUser,
      limit: 200,
    });
    res.json({ reports });
  });

  app.patch(
    '/api/admin/reports/:id/status',
    requireAuth,
    requireAdmin,
    (req: AuthenticatedRequest, res) => {
      const admin = req.authUser!;
      const reportId = Number(req.params.id);
      const nextStatus = req.body?.status as ReportStatus;
      const responseMessage =
        typeof req.body?.responseMessage === 'string' ? req.body.responseMessage.trim() : '';

      if (!Number.isInteger(reportId) || reportId <= 0) {
        res.status(400).json({ error: 'Invalid report identifier.' });
        return;
      }
      if (!VALID_STATUSES.includes(nextStatus)) {
        res.status(400).json({ error: 'Invalid report status value.' });
        return;
      }
      if (responseMessage.length > 2000) {
        res.status(400).json({ error: 'Official response cannot exceed 2,000 characters.' });
        return;
      }

      const target = db
        .prepare('SELECT id, user_id, reference_code, title, status FROM reports WHERE id = ?')
        .get(reportId) as
        | { id: number; user_id: number; reference_code: string; title: string; status: string }
        | undefined;

      if (!target) {
        res.status(404).json({ error: 'Report not found.' });
        return;
      }

      const now = new Date().toISOString();
      db.prepare('UPDATE reports SET status = ?, updated_at = ? WHERE id = ?').run(
        nextStatus,
        now,
        reportId
      );

      if (responseMessage.length > 0) {
        db.prepare(
          `INSERT INTO admin_responses (report_id, admin_id, status_at_response, message, created_at)
           VALUES (?, ?, ?, ?, ?)`
        ).run(reportId, admin.id, nextStatus, responseMessage, now);
      }

      db.prepare(
        `INSERT INTO notifications (user_id, report_id, title, message, is_read, created_at)
         VALUES (?, ?, ?, ?, 0, ?)`
      ).run(
        target.user_id,
        reportId,
        `${target.reference_code} marked ${nextStatus}`,
        responseMessage
          ? `${target.title} — Official update: ${responseMessage.slice(0, 180)}`
          : `Administrator updated status of "${target.title}" to ${nextStatus}.`,
        now
      );

      const updated = getReportById(db, reportId, admin);
      res.json({ report: updated });
    }
  );

  app.post(
    '/api/admin/reports/:id/responses',
    requireAuth,
    requireAdmin,
    (req: AuthenticatedRequest, res) => {
      const admin = req.authUser!;
      const reportId = Number(req.params.id);
      const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

      if (!Number.isInteger(reportId) || reportId <= 0) {
        res.status(400).json({ error: 'Invalid report identifier.' });
        return;
      }
      if (message.length < 3 || message.length > 2000) {
        res.status(400).json({ error: 'Official response must be between 3 and 2,000 characters.' });
        return;
      }

      const target = db
        .prepare('SELECT id, user_id, reference_code, title, status FROM reports WHERE id = ?')
        .get(reportId) as
        | { id: number; user_id: number; reference_code: string; title: string; status: ReportStatus }
        | undefined;

      if (!target) {
        res.status(404).json({ error: 'Report not found.' });
        return;
      }

      const now = new Date().toISOString();
      db.prepare(
        `INSERT INTO admin_responses (report_id, admin_id, status_at_response, message, created_at)
         VALUES (?, ?, ?, ?, ?)`
      ).run(reportId, admin.id, target.status, message, now);

      db.prepare('UPDATE reports SET updated_at = ? WHERE id = ?').run(now, reportId);

      db.prepare(
        `INSERT INTO notifications (user_id, report_id, title, message, is_read, created_at)
         VALUES (?, ?, ?, ?, 0, ?)`
      ).run(
        target.user_id,
        reportId,
        `Official Response on ${target.reference_code}`,
        message.slice(0, 200),
        now
      );

      const updated = getReportById(db, reportId, admin);
      res.status(201).json({ report: updated });
    }
  );

  app.patch(
    '/api/admin/users/:id',
    requireAuth,
    requireAdmin,
    (req: AuthenticatedRequest, res) => {
      const admin = req.authUser!;
      const targetUserId = Number(req.params.id);
      if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
        res.status(400).json({ error: 'Invalid user identifier.' });
        return;
      }
      if (targetUserId === admin.id) {
        res.status(400).json({ error: 'You cannot deactivate or demote your own active admin session.' });
        return;
      }

      const row = db
        .prepare('SELECT id, role, is_active, password_hash FROM users WHERE id = ?')
        .get(targetUserId) as
        | { id: number; role: 'student' | 'admin'; is_active: number; password_hash: string }
        | undefined;

      if (!row || row.password_hash === '!demo-locked') {
        res.status(404).json({ error: 'User account not found.' });
        return;
      }

      const nextActive =
        typeof req.body?.isActive === 'boolean' ? (req.body.isActive ? 1 : 0) : row.is_active;
      const nextRole =
        req.body?.role === 'admin' || req.body?.role === 'student' ? req.body.role : row.role;

      db.prepare('UPDATE users SET is_active = ?, role = ? WHERE id = ?').run(
        nextActive,
        nextRole,
        targetUserId
      );

      res.json({ ok: true, id: targetUserId, isActive: nextActive === 1, role: nextRole });
    }
  );

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CAMPUS PULSE server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start CAMPUS PULSE server:', err);
  process.exit(1);
});
