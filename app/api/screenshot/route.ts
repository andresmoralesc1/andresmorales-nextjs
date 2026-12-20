import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { checkRateLimit, bumpRateLimit, clientIp } from '@/lib/rate-limit';
import { isSafePublicUrl } from '@/lib/url-safety';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const RATE_LIMIT_ROUTE = 'screenshot';
const RATE_LIMIT_MAX = 20; // 20 uncached screenshot fetches / hour / IP
const MAX_HASH_CACHE_FILES = 250;
const HASH_FILE_RE = /^[0-9a-f]{16}\.(png|jpg)$/;

function pruneHashCache(cacheDir: string) {
  try {
    const entries = fs
      .readdirSync(cacheDir)
      .filter((name) => HASH_FILE_RE.test(name))
      .map((name) => {
        const full = path.join(cacheDir, name);
        return { full, mtime: fs.statSync(full).mtimeMs };
      });

    if (entries.length <= MAX_HASH_CACHE_FILES) return;
    entries.sort((a, b) => a.mtime - b.mtime);
    const toRemove = entries.slice(0, entries.length - MAX_HASH_CACHE_FILES);
    for (const item of toRemove) {
      try {
        fs.unlinkSync(item.full);
      } catch {
        // ignore concurrent unlink
      }
    }
  } catch {
    // ignore cleanup failures
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl || !isSafePublicUrl(targetUrl.trim())) {
    return new NextResponse('URL inválida o no permitida', { status: 400 });
  }

  const cleanUrl = targetUrl.trim();
  const hash = crypto.createHash('md5').update(cleanUrl).digest('hex').slice(0, 16);
  const cacheDir = path.join(process.cwd(), 'public', 'screenshots');

  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  const cachePng = path.join(cacheDir, `${hash}.png`);
  const cacheJpg = path.join(cacheDir, `${hash}.jpg`);

  // 1. Serve cached file if exists (does not consume rate limit)
  if (fs.existsSync(cachePng) && fs.statSync(cachePng).size > 1500) {
    const fileBuffer = fs.readFileSync(cachePng);
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400',
      },
    });
  }

  if (fs.existsSync(cacheJpg) && fs.statSync(cacheJpg).size > 1500) {
    const fileBuffer = fs.readFileSync(cacheJpg);
    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400',
      },
    });
  }

  // Rate limit uncached fetches to prevent quota & disk abuse
  const ip = clientIp(req);
  const rl = checkRateLimit(RATE_LIMIT_ROUTE, ip, RATE_LIMIT_MAX);
  if (!rl.allowed) {
    return new NextResponse('Too many screenshot requests', {
      status: 429,
      headers: { 'Retry-After': String(rl.retryInSec || 60) },
    });
  }
  bumpRateLimit(RATE_LIMIT_ROUTE, ip);

  // 2. Fetch live mobile screenshot via Thum.io
  try {
    const thumUrl = `https://image.thum.io/get/width/390/crop/844/noanimate/${encodeURIComponent(cleanUrl)}`;
    const res = await fetch(thumUrl, { signal: AbortSignal.timeout(12000) });
    if (res.ok) {
      const buffer = Buffer.from(await res.arrayBuffer());
      if (buffer.length > 2000) {
        fs.writeFileSync(cachePng, buffer);
        pruneHashCache(cacheDir);
        return new NextResponse(buffer, {
          headers: {
            'Content-Type': 'image/png',
            'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400',
          },
        });
      }
    }
  } catch (err) {
    console.warn('[screenshot-api] Thum.io fetch failed, trying microlink:', err);
  }

  // 3. Fallback to Microlink direct embed
  try {
    const microUrl = `https://api.microlink.io?url=${encodeURIComponent(cleanUrl)}&screenshot=true&meta=false&embed=screenshot.url&viewport.isMobile=true&viewport.width=390&viewport.height=844`;
    const res = await fetch(microUrl, { signal: AbortSignal.timeout(15000) });
    if (res.ok) {
      const buffer = Buffer.from(await res.arrayBuffer());
      if (buffer.length > 2000) {
        fs.writeFileSync(cachePng, buffer);
        pruneHashCache(cacheDir);
        return new NextResponse(buffer, {
          headers: {
            'Content-Type': 'image/png',
            'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400',
          },
        });
      }
    }
  } catch (err) {
    console.warn('[screenshot-api] Microlink fetch failed:', err);
  }

  // 4. Fallback redirect
  return NextResponse.redirect(
    `https://image.thum.io/get/width/390/crop/844/noanimate/${encodeURIComponent(cleanUrl)}`
  );
}
