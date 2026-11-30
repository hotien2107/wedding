import { NextRequest, NextResponse } from 'next/server';
import { extractGoogleDriveFileId } from '@/lib/drive';

/**
 * Proxies audio files from Google Drive (`drive.google.com/file/d/{ID}/view`)
 * so HTML5 `<audio>` can stream MP3/M4A files shared on Google Drive without HTML wrapper or CORS blocks.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const rawUrl = searchParams.get('url');

  const driveId = id || (rawUrl ? extractGoogleDriveFileId(rawUrl) : null);
  const targetUrl = driveId
    ? `https://drive.google.com/uc?export=download&id=${driveId}`
    : rawUrl;

  if (!targetUrl) {
    return NextResponse.json({ ok: false, error: 'Missing audio id or url' }, { status: 400 });
  }

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      },
      redirect: 'follow',
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { ok: false, error: `Upstream returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const contentType = upstream.headers.get('content-type') || 'audio/mpeg';
    const contentLength = upstream.headers.get('content-length');

    const headers = new Headers();
    headers.set('Content-Type', contentType.includes('text/html') ? 'audio/mpeg' : contentType);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Cache-Control', 'public, max-age=86400');
    if (contentLength) {
      headers.set('Content-Length', contentLength);
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to stream audio',
      },
      { status: 500 }
    );
  }
}
