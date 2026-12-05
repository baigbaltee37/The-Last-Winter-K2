import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type {
  AdminOverviewPayload,
  AdminResponseItem,
  AdminUserRecord,
  AuthUser,
  CampusStats,
  Department,
  DepartmentStat,
  NotificationItem,
  ReportImage,
  ReportItem,
  ReportPriority,
  ReportStatus,
  StudentDashboardPayload,
  TrendPoint,
} from '../src/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'campus_pulse.db');

export const DEPARTMENTS_SEED: Array<{
  name: string;
  slug: string;
  description: string;
  leadOffice: string;
}> = [
  {
    name: 'Canteen',
    slug: 'canteen',
    description: 'Food hygiene, seating capacity, pricing compliance, and dining hall maintenance.',
    leadOffice: 'Student Services & Mess Committee',
  },
  {
    name: 'Transport',
    slug: 'transport',
    description: 'Campus shuttle schedules, route coverage, vehicle AC/heating, and bus bay safety.',
    leadOffice: 'Transport & Fleet Operations',
  },
  {
    name: 'Computer Labs',
    slug: 'computer-labs',
    description: 'Workstation hardware, IDE/software licensing, lab network stability, and cooling.',
    leadOffice: 'IT Systems & Lab Engineering',
  },
  {
    name: 'Classrooms',
    slug: 'classrooms',
    description: 'Multimedia projectors, lecture acoustics, HVAC comfort, and seating ergonomics.',
    leadOffice: 'Academic Facilities Wing',
  },
  {
    name: 'Library',
    slug: 'library',
    description: 'Quiet study zones, Wi-Fi coverage, power outlets, and reference catalog access.',
    leadOffice: 'Central Knowledge Resource Center',
  },
  {
    name: 'Washrooms',
    slug: 'washrooms',
    description: 'Sanitation frequency, plumbing repairs, ventilation, and supply restocking.',
    leadOffice: 'Campus Housekeeping & Plumbing',
  },
  {
    name: 'Electricity',
    slug: 'electricity',
    description: 'Backup generator switchover, corridor lighting, voltage stability, and sockets.',
    leadOffice: 'Electrical & Power Engineering',
  },
  {
    name: 'Water Facilities',
    slug: 'water-facilities',
    description: 'RO drinking water filtration, cooler maintenance, and water pressure consistency.',
    leadOffice: 'Utilities & Water Quality Cell',
  },
  {
    name: 'Other',
    slug: 'other',
    description: 'Walkways, parking bays, campus security lighting, sports courts, and general issues.',
    leadOffice: 'Campus Operations Desk',
  },
];

export function initDatabase(): DatabaseSync {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      student_id TEXT,
      department_name TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student', 'admin')),
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      lead_office TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_code TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      department_id INTEGER NOT NULL REFERENCES departments(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      priority TEXT NOT NULL CHECK(priority IN ('Low', 'Medium', 'High')),
      status TEXT NOT NULL DEFAULT 'Submitted' CHECK(status IN ('Submitted', 'Under Review', 'In Progress', 'Resolved', 'Rejected')),
      is_anonymous INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS report_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
      file_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      UNIQUE(report_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS admin_responses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_id INTEGER NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
      admin_id INTEGER NOT NULL REFERENCES users(id),
      status_at_response TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      report_id INTEGER REFERENCES reports(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_reports_department ON reports(department_id);
    CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
    CREATE INDEX IF NOT EXISTS idx_reports_user ON reports(user_id);
    CREATE INDEX IF NOT EXISTS idx_votes_report ON votes(report_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
  `);

  const insertDept = db.prepare(
    `INSERT OR IGNORE INTO departments (name, slug, description, lead_office, is_active)
     VALUES (?, ?, ?, ?, 1)`
  );
  for (const dept of DEPARTMENTS_SEED) {
    insertDept.run(dept.name, dept.slug, dept.description, dept.leadOffice);
  }

  seedDemoDataIfEmpty(db);
  return db;
}

function daysAgoIso(daysAgo: number, hour = 10): string {
  const d = new Date();
  d.setUTCHours(hour, 15, 0, 0);
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString();
}

function seedDemoDataIfEmpty(db: DatabaseSync): void {
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM reports').get() as { cnt: number };
  if (countRow.cnt > 0) return;

  // Seed non-loginable sample student profiles and a campus review placeholder purely for demo report ownership
  const insertUser = db.prepare(
    `INSERT OR IGNORE INTO users (full_name, email, student_id, department_name, password_hash, role, is_active, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
  );

  const seedTimestamp = daysAgoIso(14, 8);
  insertUser.run(
    'Ayesha Tariq',
    'ayesha.demo@student.nutech.edu.pk',
    'NUTECH-22-CS-019',
    'Computer Science',
    '!demo-locked',
    'student',
    seedTimestamp
  );
  insertUser.run(
    'Bilal Mehmood',
    'bilal.demo@student.nutech.edu.pk',
    'NUTECH-23-EE-084',
    'Electrical Engineering',
    '!demo-locked',
    'student',
    seedTimestamp
  );
  insertUser.run(
    'Hamza Qureshi',
    'hamza.demo@student.nutech.edu.pk',
    'NUTECH-21-ME-037',
    'Mechanical Engineering',
    '!demo-locked',
    'student',
    seedTimestamp
  );
  insertUser.run(
    'NUTECH Operations Desk (Demo)',
    'ops.demo@campus.nutech.edu.pk',
    'NUTECH-OPS-DEMO',
    'Campus Operations',
    '!demo-locked',
    'student',
    seedTimestamp
  );

  const ayesha = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get('ayesha.demo@student.nutech.edu.pk') as { id: number };
  const bilal = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get('bilal.demo@student.nutech.edu.pk') as { id: number };
  const hamza = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get('hamza.demo@student.nutech.edu.pk') as { id: number };
  const opsResponder = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get('ops.demo@campus.nutech.edu.pk') as { id: number };

  const deptMap = new Map<string, number>();
  const deptRows = db.prepare('SELECT id, name FROM departments').all() as Array<{
    id: number;
    name: string;
  }>;
  for (const r of deptRows) {
    deptMap.set(r.name, r.id);
  }

  const demoReports: Array<{
    code: string;
    userId: number;
    dept: string;
    title: string;
    description: string;
    location: string;
    priority: ReportPriority;
    status: ReportStatus;
    isAnonymous: number;
    createdAt: string;
    updatedAt: string;
    voteUserIds: number[];
    response?: { status: ReportStatus; message: string; createdAt: string };
  }> = [
    {
      code: 'CP-2026-1001',
      userId: ayesha.id,
      dept: 'Computer Labs',
      title: '12 workstations in Programming Lab 3 losing LAN connectivity during exams',
      description:
        'Row B and Row C desktop terminals in Academic Block B Lab 3 drop Ethernet packets every 15 minutes under lab load, interrupting compiler submissions and Git pushes.',
      location: 'Academic Block B — Ground Floor, Lab 3',
      priority: 'High',
      status: 'In Progress',
      isAnonymous: 0,
      createdAt: daysAgoIso(9, 9),
      updatedAt: daysAgoIso(2, 14),
      voteUserIds: [ayesha.id, bilal.id, hamza.id],
      response: {
        status: 'In Progress',
        message:
          'IT Systems inspected the rack switch and confirmed a failing 24-port uplink module. Replacement Cisco PoE switch is scheduled for installation this evening.',
        createdAt: daysAgoIso(2, 14),
      },
    },
    {
      code: 'CP-2026-1002',
      userId: bilal.id,
      dept: 'Water Facilities',
      title: 'RO water dispenser filter indicator flashing red near Engineering Workshop',
      description:
        'The primary chilled water station outside Mechanical Workshop Wing has low flow and a warning LED for sediment cartridge replacement.',
      location: 'Engineering Workshop Corridor, Gate 2',
      priority: 'High',
      status: 'Resolved',
      isAnonymous: 0,
      createdAt: daysAgoIso(11, 11),
      updatedAt: daysAgoIso(4, 16),
      voteUserIds: [bilal.id, hamza.id],
      response: {
        status: 'Resolved',
        message:
          'Utilities & Water Quality Cell replaced both RO membrane and carbon pre-filter cartridges and logged TDS verification at 118 ppm.',
        createdAt: daysAgoIso(4, 16),
      },
    },
    {
      code: 'CP-2026-1003',
      userId: hamza.id,
      dept: 'Transport',
      title: 'Evening Route 4 shuttle departing 10 minutes ahead of published timetable',
      description:
        'Students finishing 4:30 PM lab sessions on Tuesday and Thursday found the Sector G-11 shuttle already departed from Bay 2 before 4:35 PM.',
      location: 'Main Transport Bay — Stand 2',
      priority: 'Medium',
      status: 'Under Review',
      isAnonymous: 1,
      createdAt: daysAgoIso(6, 17),
      updatedAt: daysAgoIso(3, 10),
      voteUserIds: [ayesha.id, bilal.id, hamza.id],
      response: {
        status: 'Under Review',
        message:
          'Transport Office has pulled GPS dispatch timestamps for Route 4 and is auditing driver departure logs with the fleet supervisor.',
        createdAt: daysAgoIso(3, 10),
      },
    },
    {
      code: 'CP-2026-1004',
      userId: ayesha.id,
      dept: 'Library',
      title: 'Power strips unavailable on Silent Reading Zone tables 8 through 14',
      description:
        'Floor junction boxes along the north glass wall of the Central Library do not supply power, leaving students unable to charge laptops during extended study hours.',
      location: 'Central Library — 2nd Floor North Wing',
      priority: 'Medium',
      status: 'Resolved',
      isAnonymous: 0,
      createdAt: daysAgoIso(12, 13),
      updatedAt: daysAgoIso(5, 15),
      voteUserIds: [ayesha.id, bilal.id],
      response: {
        status: 'Resolved',
        message:
          'Electrical Maintenance reset the tripped sub-breaker and replaced two worn floor outlet modules. All 14 study stations are live.',
        createdAt: daysAgoIso(5, 15),
      },
    },
    {
      code: 'CP-2026-1005',
      userId: bilal.id,
      dept: 'Classrooms',
      title: 'Overhead projector flickering cyan in Lecture Hall LH-204',
      description:
        'HDMI signal intermittently drops to a cyan tint during morning calculus lectures, making circuit diagrams hard to read from back rows.',
      location: 'Academic Block A — Room LH-204',
      priority: 'Medium',
      status: 'Submitted',
      isAnonymous: 0,
      createdAt: daysAgoIso(1, 9),
      updatedAt: daysAgoIso(1, 9),
      voteUserIds: [bilal.id],
    },
    {
      code: 'CP-2026-1006',
      userId: hamza.id,
      dept: 'Washrooms',
      title: 'Broken door latch and leaking sink trap in Block C 1st floor washroom',
      description:
        'Cubicle 2 latch does not lock and the middle basin drain trap drips continuously onto the tiled floor.',
      location: 'Academic Block C — 1st Floor East',
      priority: 'High',
      status: 'In Progress',
      isAnonymous: 1,
      createdAt: daysAgoIso(4, 12),
      updatedAt: daysAgoIso(1, 14),
      voteUserIds: [ayesha.id, hamza.id],
      response: {
        status: 'In Progress',
        message:
          'Plumbing team shut off the isolated valve and ordered stainless latch hardware; repair completion scheduled within 24 hours.',
        createdAt: daysAgoIso(1, 14),
      },
    },
    {
      code: 'CP-2026-1007',
      userId: ayesha.id,
      dept: 'Canteen',
      title: 'Peak-hour queue congestion at Main Cafeteria cash counter',
      description:
        'Between 1:00 PM and 1:45 PM, single POS terminal causes 20-minute queues, leaving students little time before afternoon labs.',
      location: 'Main Student Cafeteria — Counter 1',
      priority: 'Low',
      status: 'Under Review',
      isAnonymous: 0,
      createdAt: daysAgoIso(3, 13),
      updatedAt: daysAgoIso(2, 11),
      voteUserIds: [ayesha.id, bilal.id],
      response: {
        status: 'Under Review',
        message:
          'Mess Committee is evaluating a dedicated express beverage & snack counter during the 1:00 PM lunch window.',
        createdAt: daysAgoIso(2, 11),
      },
    },
    {
      code: 'CP-2026-1008',
      userId: hamza.id,
      dept: 'Electricity',
      title: 'Request to keep floodlights active at Futsal Court until 11:30 PM on weekdays',
      description:
        'Hostel residents requested extending sports floodlights past 10:00 PM into late night hours.',
      location: 'Sports Complex — Outdoor Futsal Court',
      priority: 'Low',
      status: 'Rejected',
      isAnonymous: 0,
      createdAt: daysAgoIso(8, 18),
      updatedAt: daysAgoIso(6, 10),
      voteUserIds: [hamza.id],
      response: {
        status: 'Rejected',
        message:
          'Campus energy conservation and hostel quiet-hour regulations mandate exterior court lighting shutoff at 10:00 PM.',
        createdAt: daysAgoIso(6, 10),
      },
    },
  ];

  const insertReport = db.prepare(
    `INSERT INTO reports (
       reference_code, user_id, department_id, title, description, location,
       priority, status, is_anonymous, is_demo, created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
  );
  const insertVote = db.prepare(
    `INSERT OR IGNORE INTO votes (report_id, user_id, created_at) VALUES (?, ?, ?)`
  );
  const insertResp = db.prepare(
    `INSERT INTO admin_responses (report_id, admin_id, status_at_response, message, created_at)
     VALUES (?, ?, ?, ?, ?)`
  );

  for (const r of demoReports) {
    const deptId = deptMap.get(r.dept) ?? 1;
    const res = insertReport.run(
      r.code,
      r.userId,
      deptId,
      r.title,
      r.description,
      r.location,
      r.priority,
      r.status,
      r.isAnonymous,
      r.createdAt,
      r.updatedAt
    );
    const reportId = Number(res.lastInsertRowid);
    for (const uid of r.voteUserIds) {
      insertVote.run(reportId, uid, r.createdAt);
    }
    if (r.response) {
      insertResp.run(
        reportId,
        opsResponder.id,
        r.response.status,
        r.response.message,
        r.response.createdAt
      );
    }
  }
}

interface RawReportRow {
  id: number;
  reference_code: string;
  user_id: number;
  department_id: number;
  department_name: string;
  title: string;
  description: string;
  location: string;
  priority: ReportPriority;
  status: ReportStatus;
  is_anonymous: number;
  is_demo: number;
  author_name: string;
  author_email: string;
  author_student_id: string | null;
  author_department: string | null;
  votes_count: number;
  viewer_voted: number;
  created_at: string;
  updated_at: string;
}

function hydrateReportRows(
  db: DatabaseSync,
  rows: RawReportRow[],
  viewer: AuthUser | null | undefined
): ReportItem[] {
  if (rows.length === 0) return [];
  const isAdmin = viewer?.role === 'admin';
  const viewerId = viewer?.id ?? -1;

  const imgStmt = db.prepare(
    `SELECT id, file_name, file_path, mime_type, size_bytes
     FROM report_images WHERE report_id = ? ORDER BY id ASC`
  );
  const respStmt = db.prepare(
    `SELECT ar.id, ar.report_id, u.full_name AS admin_name, ar.status_at_response, ar.message, ar.created_at
     FROM admin_responses ar
     JOIN users u ON u.id = ar.admin_id
     WHERE ar.report_id = ?
     ORDER BY ar.created_at ASC`
  );

  return rows.map((row) => {
    const isAnon = row.is_anonymous === 1;
    const isOwner = viewerId === row.user_id;

    const imagesRaw = imgStmt.all(row.id) as Array<{
      id: number;
      file_name: string;
      file_path: string;
      mime_type: string;
      size_bytes: number;
    }>;
    const responsesRaw = respStmt.all(row.id) as Array<{
      id: number;
      report_id: number;
      admin_name: string;
      status_at_response: ReportStatus;
      message: string;
      created_at: string;
    }>;

    const images: ReportImage[] = imagesRaw.map((img) => ({
      id: img.id,
      url: img.file_path,
      fileName: img.file_name,
      mimeType: img.mime_type,
      sizeBytes: img.size_bytes,
    }));

    const responses: AdminResponseItem[] = responsesRaw.map((resp) => ({
      id: resp.id,
      reportId: resp.report_id,
      adminName: resp.admin_name,
      statusAtResponse: resp.status_at_response,
      message: resp.message,
      createdAt: resp.created_at,
    }));

    const item: ReportItem = {
      id: row.id,
      referenceCode: row.reference_code,
      departmentId: row.department_id,
      departmentName: row.department_name,
      title: row.title,
      description: row.description,
      location: row.location,
      priority: row.priority,
      status: row.status,
      isAnonymous: isAnon,
      isDemo: row.is_demo === 1,
      authorDisplay: isAnon ? 'Anonymous Student' : row.author_name,
      authorDepartment: isAnon ? null : row.author_department,
      isOwner,
      votesCount: row.votes_count,
      viewerHasVoted: row.viewer_voted > 0,
      images,
      responses,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    if (isAdmin) {
      item.accountabilityName = row.author_name;
      item.accountabilityEmail = row.author_email;
      item.accountabilityStudentId = row.author_student_id;
    }

    return item;
  });
}

export function listDepartments(db: DatabaseSync): Department[] {
  return db
    .prepare(
      `SELECT id, name, slug, description, lead_office AS leadOffice
       FROM departments
       WHERE is_active = 1
       ORDER BY id ASC`
    )
    .all() as unknown as Department[];
}

export interface ListReportsOptions {
  search?: string;
  departmentId?: number;
  status?: string;
  priority?: string;
  source?: 'all' | 'live' | 'demo';
  mineUserId?: number;
  limit?: number;
  viewer?: AuthUser | null;
}

export function listReports(db: DatabaseSync, options: ListReportsOptions): ReportItem[] {
  const conditions: string[] = [];
  const params: Array<string | number> = [options.viewer?.id ?? -1];

  if (options.search && options.search.trim().length > 0) {
    const q = `%${options.search.trim().toLowerCase()}%`;
    conditions.push(
      '(LOWER(r.title) LIKE ? OR LOWER(r.description) LIKE ? OR LOWER(r.location) LIKE ? OR LOWER(r.reference_code) LIKE ?)'
    );
    params.push(q, q, q, q);
  }

  if (options.departmentId && options.departmentId > 0) {
    conditions.push('r.department_id = ?');
    params.push(options.departmentId);
  }

  if (
    options.status &&
    ['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Rejected'].includes(options.status)
  ) {
    conditions.push('r.status = ?');
    params.push(options.status);
  }

  if (options.priority && ['Low', 'Medium', 'High'].includes(options.priority)) {
    conditions.push('r.priority = ?');
    params.push(options.priority);
  }

  if (options.source === 'live') {
    conditions.push('r.is_demo = 0');
  } else if (options.source === 'demo') {
    conditions.push('r.is_demo = 1');
  }

  if (options.mineUserId && options.mineUserId > 0) {
    conditions.push('r.user_id = ?');
    params.push(options.mineUserId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limitVal = Math.min(Math.max(options.limit ?? 100, 1), 200);
  params.push(limitVal);

  const sql = `
    SELECT
      r.id, r.reference_code, r.user_id, r.department_id,
      d.name AS department_name,
      r.title, r.description, r.location, r.priority, r.status,
      r.is_anonymous, r.is_demo,
      u.full_name AS author_name,
      u.email AS author_email,
      u.student_id AS author_student_id,
      u.department_name AS author_department,
      (SELECT COUNT(*) FROM votes v WHERE v.report_id = r.id) AS votes_count,
      (SELECT COUNT(*) FROM votes v2 WHERE v2.report_id = r.id AND v2.user_id = ?) AS viewer_voted,
      r.created_at, r.updated_at
    FROM reports r
    JOIN departments d ON d.id = r.department_id
    JOIN users u ON u.id = r.user_id
    ${whereClause}
    ORDER BY r.created_at DESC, r.id DESC
    LIMIT ?
  `;

  const rows = db.prepare(sql).all(...params) as unknown as RawReportRow[];
  return hydrateReportRows(db, rows, options.viewer);
}

export function getReportById(
  db: DatabaseSync,
  reportId: number,
  viewer?: AuthUser | null
): ReportItem | null {
  const sql = `
    SELECT
      r.id, r.reference_code, r.user_id, r.department_id,
      d.name AS department_name,
      r.title, r.description, r.location, r.priority, r.status,
      r.is_anonymous, r.is_demo,
      u.full_name AS author_name,
      u.email AS author_email,
      u.student_id AS author_student_id,
      u.department_name AS author_department,
      (SELECT COUNT(*) FROM votes v WHERE v.report_id = r.id) AS votes_count,
      (SELECT COUNT(*) FROM votes v2 WHERE v2.report_id = r.id AND v2.user_id = ?) AS viewer_voted,
      r.created_at, r.updated_at
    FROM reports r
    JOIN departments d ON d.id = r.department_id
    JOIN users u ON u.id = r.user_id
    WHERE r.id = ?
  `;
  const row = db.prepare(sql).get(viewer?.id ?? -1, reportId) as unknown as RawReportRow | undefined;
  if (!row) return null;
  return hydrateReportRows(db, [row], viewer)[0] ?? null;
}

export function getCampusStats(db: DatabaseSync): CampusStats {
  const counts = db
    .prepare(
      `SELECT
         COUNT(*) AS totalReports,
         SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) AS resolvedReports,
         SUM(CASE WHEN status IN ('Submitted', 'Under Review', 'In Progress') THEN 1 ELSE 0 END) AS pendingReports,
         SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejectedReports,
         SUM(CASE WHEN priority = 'High' AND status != 'Resolved' AND status != 'Rejected' THEN 1 ELSE 0 END) AS highPriorityReports,
         SUM(CASE WHEN is_demo = 1 THEN 1 ELSE 0 END) AS demoReportsCount,
         SUM(CASE WHEN is_demo = 0 THEN 1 ELSE 0 END) AS liveReportsCount
       FROM reports`
    )
    .get() as Record<string, number | null>;

  const deptCount = db
    .prepare('SELECT COUNT(*) AS cnt FROM departments WHERE is_active = 1')
    .get() as { cnt: number };
  const votesCount = db.prepare('SELECT COUNT(*) AS cnt FROM votes').get() as { cnt: number };

  return {
    totalReports: counts.totalReports ?? 0,
    resolvedReports: counts.resolvedReports ?? 0,
    pendingReports: counts.pendingReports ?? 0,
    rejectedReports: counts.rejectedReports ?? 0,
    highPriorityReports: counts.highPriorityReports ?? 0,
    activeDepartments: deptCount.cnt ?? 0,
    demoReportsCount: counts.demoReportsCount ?? 0,
    liveReportsCount: counts.liveReportsCount ?? 0,
    totalVotesCast: votesCount.cnt ?? 0,
  };
}

export function getDepartmentStats(db: DatabaseSync): DepartmentStat[] {
  const rows = db
    .prepare(
      `SELECT
         d.id,
         d.name,
         d.slug,
         d.lead_office AS leadOffice,
         COUNT(r.id) AS totalCount,
         COALESCE(SUM(CASE WHEN r.status IN ('Submitted', 'Under Review', 'In Progress') THEN 1 ELSE 0 END), 0) AS openCount,
         COALESCE(SUM(CASE WHEN r.status = 'Resolved' THEN 1 ELSE 0 END), 0) AS resolvedCount,
         COALESCE(SUM(CASE WHEN r.priority = 'High' AND r.status IN ('Submitted', 'Under Review', 'In Progress') THEN 1 ELSE 0 END), 0) AS highPriorityCount
       FROM departments d
       LEFT JOIN reports r ON r.department_id = d.id
       WHERE d.is_active = 1
       GROUP BY d.id
       ORDER BY totalCount DESC, d.id ASC`
    )
    .all() as unknown as DepartmentStat[];
  return rows;
}

export function getIssueTrends(db: DatabaseSync): TrendPoint[] {
  const rows = db
    .prepare(
      `SELECT
         substr(created_at, 1, 10) AS day,
         COUNT(*) AS submitted
       FROM reports
       GROUP BY substr(created_at, 1, 10)`
    )
    .all() as Array<{ day: string; submitted: number }>;

  const resolvedRows = db
    .prepare(
      `SELECT
         substr(updated_at, 1, 10) AS day,
         COUNT(*) AS resolved
       FROM reports
       WHERE status = 'Resolved'
       GROUP BY substr(updated_at, 1, 10)`
    )
    .all() as Array<{ day: string; resolved: number }>;

  const submittedMap = new Map<string, number>();
  for (const r of rows) submittedMap.set(r.day, r.submitted);

  const resolvedMap = new Map<string, number>();
  for (const r of resolvedRows) resolvedMap.set(r.day, r.resolved);

  const points: TrendPoint[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const isoDay = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    points.push({
      date: isoDay,
      label,
      submitted: submittedMap.get(isoDay) ?? 0,
      resolved: resolvedMap.get(isoDay) ?? 0,
    });
  }
  return points;
}

export function getStudentDashboard(db: DatabaseSync, user: AuthUser): StudentDashboardPayload {
  const myReports = listReports(db, {
    mineUserId: user.id,
    viewer: user,
    limit: 100,
  });

  const resolvedCount = myReports.filter((r) => r.status === 'Resolved').length;
  const pendingCount = myReports.filter((r) =>
    ['Submitted', 'Under Review', 'In Progress'].includes(r.status)
  ).length;
  const totalVotesReceived = myReports.reduce((acc, r) => acc + r.votesCount, 0);

  const notifications = db
    .prepare(
      `SELECT id, report_id AS reportId, title, message, is_read AS isReadRaw, created_at AS createdAt
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 25`
    )
    .all(user.id) as Array<{
    id: number;
    reportId: number | null;
    title: string;
    message: string;
    isReadRaw: number;
    createdAt: string;
  }>;

  const formattedNotifications: NotificationItem[] = notifications.map((n) => ({
    id: n.id,
    reportId: n.reportId,
    title: n.title,
    message: n.message,
    isRead: n.isReadRaw === 1,
    createdAt: n.createdAt,
  }));

  const recentActivity: StudentDashboardPayload['recentActivity'] = [];
  for (const notif of formattedNotifications.slice(0, 6)) {
    recentActivity.push({
      id: `notif-${notif.id}`,
      type: notif.title.toLowerCase().includes('response') ? 'response' : 'status',
      title: notif.title,
      detail: notif.message,
      reportId: notif.reportId,
      timestamp: notif.createdAt,
    });
  }
  for (const rep of myReports.slice(0, 6)) {
    recentActivity.push({
      id: `sub-${rep.id}`,
      type: 'submission',
      title: `Submitted ${rep.referenceCode} (${rep.departmentName})`,
      detail: rep.title,
      reportId: rep.id,
      timestamp: rep.createdAt,
    });
  }
  recentActivity.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return {
    stats: {
      totalSubmitted: myReports.length,
      resolvedCount,
      pendingCount,
      totalVotesReceived,
    },
    myReports,
    notifications: formattedNotifications,
    recentActivity: recentActivity.slice(0, 8),
  };
}

export function getAdminOverview(db: DatabaseSync): AdminOverviewPayload {
  const stats = getCampusStats(db);
  const departmentStats = getDepartmentStats(db);
  const trends = getIssueTrends(db);

  const statusRows = db
    .prepare('SELECT status, COUNT(*) AS cnt FROM reports GROUP BY status')
    .all() as Array<{ status: ReportStatus; cnt: number }>;

  const statusCounts: Record<ReportStatus, number> = {
    Submitted: 0,
    'Under Review': 0,
    'In Progress': 0,
    Resolved: 0,
    Rejected: 0,
  };
  for (const row of statusRows) {
    statusCounts[row.status] = row.cnt;
  }

  const users = db
    .prepare(
      `SELECT
         u.id,
         u.full_name AS fullName,
         u.email,
         u.student_id AS studentId,
         u.department_name AS departmentName,
         u.role,
         u.is_active AS isActiveRaw,
         u.created_at AS createdAt,
         (SELECT COUNT(*) FROM reports r WHERE r.user_id = u.id) AS reportsCount,
         (SELECT COUNT(*) FROM votes v WHERE v.user_id = u.id) AS votesCount
       FROM users u
       WHERE u.password_hash != '!demo-locked'
       ORDER BY u.role DESC, u.created_at DESC`
    )
    .all() as Array<{
    id: number;
    fullName: string;
    email: string;
    studentId: string | null;
    departmentName: string | null;
    role: 'student' | 'admin';
    isActiveRaw: number;
    createdAt: string;
    reportsCount: number;
    votesCount: number;
  }>;

  const formattedUsers: AdminUserRecord[] = users.map((u) => ({
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    studentId: u.studentId,
    departmentName: u.departmentName,
    role: u.role,
    isActive: u.isActiveRaw === 1,
    reportsCount: u.reportsCount,
    votesCount: u.votesCount,
    createdAt: u.createdAt,
  }));

  return {
    stats,
    departmentStats,
    trends,
    statusCounts,
    users: formattedUsers,
  };
}
