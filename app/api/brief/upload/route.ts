import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, bumpRateLimit, clientIp } from '@/lib/rate-limit';
import { requireAdmin } from '@/lib/admin-auth';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';

const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 MB
const RATE_LIMIT_MAX = 30; // 30 uploads per hour per IP
const RATE_LIMIT_ROUTE = 'brief-upload';

const ALLOWED_EXTENSIONS = new Set([
  // Images
  '.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif', '.ico', '.bmp',
  // Vector & Design
  '.ai', '.eps', '.pdf', '.psd', '.fig', '.sketch', '.xd',
  // Documents & Archives
  '.doc', '.docx', '.xls', '.xlsx', '.csv', '.txt', '.rtf', '.odt', '.ppt', '.pptx',
  '.zip', '.rar', '.7z'
]);

function getSigningSecret(): string {
  return process.env.ADMIN_COOKIE_SECRET || process.env.DRAFTS_ADMIN_TOKEN || '';
}

function signDeleteToken(publicUrl: string): string {
  const secret = getSigningSecret();
  if (!secret) return '';
  return crypto.createHmac('sha256', secret).update(`brief-delete:${publicUrl}`).digest('hex');
}

function verifyDeleteToken(publicUrl: string, token: string): boolean {
  const expected = signDeleteToken(publicUrl);
  if (!expected || !token || token.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(token));
}

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const rl = checkRateLimit(RATE_LIMIT_ROUTE, ip, RATE_LIMIT_MAX);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Demasiadas subidas de archivos. Por favor espera unos minutos.' },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Form data inválido' }, { status: 400 });
  }

  const file = formData.get('file') as File | null;
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No se envió ningún archivo' }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: `El archivo supera el límite de 15 MB (${(file.size / (1024 * 1024)).toFixed(1)} MB)` },
      { status: 400 }
    );
  }

  const originalName = file.name || 'archivo';
  const ext = path.extname(originalName).toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return NextResponse.json(
      { error: `Extensión de archivo "${ext}" no permitida. Formatos válidos: imágenes, vectores (.AI, .EPS, .SVG, .PDF) y documentos.` },
      { status: 400 }
    );
  }

  // Sanitize base name
  const rawBase = path.basename(originalName, ext);
  const cleanBase = rawBase
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40) || 'archivo';

  const datePrefix = new Date().toISOString().slice(0, 7); // e.g. "2026-12"
  const targetDir = path.join(process.cwd(), 'public', 'uploads', 'briefs', datePrefix);

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const randomHash = crypto.randomBytes(6).toString('hex');
  const finalFilename = `${cleanBase}-${Date.now().toString(36)}-${randomHash}${ext}`;
  const diskPath = path.join(targetDir, finalFilename);
  const publicUrl = `/uploads/briefs/${datePrefix}/${finalFilename}`;

  try {
    const bytes = await file.arrayBuffer();
    fs.writeFileSync(diskPath, Buffer.from(bytes));
    bumpRateLimit(RATE_LIMIT_ROUTE, ip);

    return NextResponse.json({
      ok: true,
      file: {
        name: originalName,
        url: publicUrl,
        size: file.size,
        type: file.type || ext.replace('.', ''),
        deleteToken: signDeleteToken(publicUrl),
      },
    });
  } catch (err) {
    console.error('[brief-upload] Failed to write file:', err);
    return NextResponse.json({ error: 'Error interno al guardar el archivo' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const ip = clientIp(req);
  const rl = checkRateLimit('brief-upload-delete', ip, 30);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Demasiadas solicitudes.' }, { status: 429 });
  }

  try {
    const body = await req.json().catch(() => null);
    const url = typeof body?.url === 'string' ? body.url : '';
    const deleteToken = typeof body?.deleteToken === 'string' ? body.deleteToken : '';

    if (!url.startsWith('/uploads/briefs/')) {
      return NextResponse.json({ error: 'Ruta no válida' }, { status: 400 });
    }

    // Require either the per-file HMAC deleteToken issued at upload time OR an admin session.
    const isAdmin = requireAdmin(req) === null;
    if (!isAdmin && !verifyDeleteToken(url, deleteToken)) {
      return NextResponse.json({ error: 'No autorizado para eliminar este archivo' }, { status: 401 });
    }

    const baseDir = path.resolve(process.cwd(), 'public', 'uploads', 'briefs');
    const rel = url.slice('/uploads/briefs/'.length);
    const diskPath = path.resolve(baseDir, rel);

    if (!diskPath.startsWith(baseDir + path.sep)) {
      return NextResponse.json({ error: 'Ruta fuera de alcance' }, { status: 400 });
    }

    bumpRateLimit('brief-upload-delete', ip);

    if (fs.existsSync(diskPath)) {
      fs.unlinkSync(diskPath);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'No se pudo eliminar el archivo' }, { status: 500 });
  }
}
