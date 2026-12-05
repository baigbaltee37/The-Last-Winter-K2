import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response } from 'express';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

export function ensureUploadsDir(): void {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function matchesMagicBytes(buf: Buffer, mime: string): boolean {
  if (mime === 'image/png') {
    return (
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (mime === 'image/jpeg') {
    return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/webp') {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export interface SavedUploadResult {
  storedFileName: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  urlPath: string;
}

export function validateAndSaveBase64Image(params: {
  imageData: string;
  imageMime: string;
  imageName: string;
}): SavedUploadResult {
  ensureUploadsDir();

  const mime = params.imageMime.trim().toLowerCase();
  const ext = ALLOWED_MIME_EXT[mime];
  if (!ext) {
    throw new Error('Only PNG, JPEG, and WEBP image attachments are supported.');
  }

  let base64Body = params.imageData.trim();
  const commaIdx = base64Body.indexOf(',');
  if (base64Body.startsWith('data:') && commaIdx !== -1) {
    base64Body = base64Body.slice(commaIdx + 1);
  }

  const buffer = Buffer.from(base64Body, 'base64');
  if (!buffer.length || buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Image attachment must be larger than 0 bytes and at most 2 MB.');
  }

  if (!matchesMagicBytes(buffer, mime)) {
    throw new Error('Uploaded file signature does not match the declared image format.');
  }

  const safeOrig = path
    .basename(params.imageName || `evidence.${ext}`)
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 80);

  const storedFileName = `${crypto.randomUUID()}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, storedFileName);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload target path.');
  }

  fs.writeFileSync(targetPath, buffer);

  return {
    storedFileName,
    originalName: safeOrig,
    mimeType: mime,
    sizeBytes: buffer.length,
    urlPath: `/api/uploads/${storedFileName}`,
  };
}

export function handleServeUpload(req: Request, res: Response): void {
  const rawName = String(req.params.filename || '');
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/i.test(rawName)) {
    res.status(400).json({ error: 'Invalid file identifier.' });
    return;
  }

  const resolvedPath = path.resolve(UPLOADS_DIR, rawName);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: 'Attachment not found.' });
    return;
  }

  const ext = path.extname(rawName).toLowerCase();
  const contentType =
    ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';

  res.setHeader('Content-Type', contentType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(resolvedPath);
}
