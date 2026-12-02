import { NextRequest, NextResponse } from 'next/server';
import { extractGoogleDriveFileId } from '@/lib/drive';

/**
 * Proxies audio files from Google Drive (`drive.google.com/file/d/{ID}/view`) or external direct URLs
 * with full Range request support so HTML5 `<audio>` streams smoothly across Chrome, Safari & iOS.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const rawUrl = searchParams.get('url');

  const driveId = id || (rawUrl ? extractGoogleDriveFileId(rawUrl) : null);

  const candidateUrls: string[] = driveId
    ? [
        `https://drive.usercontent.google.com/download?id=${driveId}&export=download&confirm=t`,
        `https://drive.google.com/uc?export=download&id=${driveId}&confirm=t`,
      ]
    : rawUrl
    ? [rawUrl]
    : [];

  if (candidateUrls.length === 0) {
    return NextResponse.json({ ok: false, error: 'Missing audio id or url' }, { status: 400 });
  }

  const rangeHeader = request.headers.get('range');

  for (const targetUrl of candidateUrls) {
    try {
      const reqHeaders: Record<string, string> = {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      };
      if (rangeHeader) {
        reqHeaders['Range'] = rangeHeader;
      }

      const upstream = await fetch(targetUrl, {
        headers: reqHeaders,
        redirect: 'follow',
      });

      if (!upstream.ok || !upstream.body) {
        continue;
      }

      const contentType = upstream.headers.get('content-type') || 'audio/mpeg';
      // If Google Drive returned an HTML login/permission page instead of audio bytes, try next candidate
      if (contentType.includes('text/html')) {
        continue;
      }

      const headers = new Headers();
      headers.set('Content-Type', contentType.startsWith('audio/') ? contentType : 'audio/mpeg');
      headers.set('Accept-Ranges', 'bytes');
      headers.set('Cache-Control', 'public, max-age=86400');

      const contentLength = upstream.headers.get('content-length');
      if (contentLength) headers.set('Content-Length', contentLength);

      const contentRange = upstream.headers.get('content-range');
      if (contentRange) headers.set('Content-Range', contentRange);

      return new NextResponse(upstream.body, {
        status: upstream.status === 206 ? 206 : 200,
        headers,
      });
    } catch {
      // try next candidate
    }
  }

  return NextResponse.json(
    {
      ok: false,
      error:
        'Không thể tải luồng âm thanh. Nếu dùng Google Drive, hãy đảm bảo file đã bật quyền "Bất kỳ ai có đường liên kết".',
    },
    { status: 502 }
  );
}
