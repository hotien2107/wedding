import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { PhotosServerConfig } from '@/types/wedding';
import { INITIAL_GATE_PHOTOS, INITIAL_PHOTOS, INITIAL_SLIDESHOW } from '@/data/weddingData';

const CONFIG_FILE_PATH = path.join(process.cwd(), 'data', 'photosConfig.json');
const PUBLIC_PHOTOS_DIR = path.join(process.cwd(), 'public', 'photos');

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.gif',
  '.mp3',
  '.m4a',
  '.wav',
  '.ogg',
  '.aac',
]);

async function ensureDirectories() {
  try {
    await fs.mkdir(path.dirname(CONFIG_FILE_PATH), { recursive: true });
    await fs.mkdir(PUBLIC_PHOTOS_DIR, { recursive: true });
  } catch {
    // Ignore on read-only serverless filesystems (e.g. Vercel)
  }
}

async function scanPublicPhotosDir(dirPath: string, baseUrl = '/photos'): Promise<string[]> {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const results: string[] = [];
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = path.join(dirPath, entry.name);
      const urlPath = `${baseUrl}/${entry.name}`;
      if (entry.isDirectory()) {
        const nested = await scanPublicPhotosDir(fullPath, urlPath);
        results.push(...nested);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (IMAGE_EXTENSIONS.has(ext)) {
          results.push(urlPath);
        }
      }
    }
    return results;
  } catch {
    return [];
  }
}

async function readServerPhotosConfig(): Promise<PhotosServerConfig> {
  try {
    const raw = await fs.readFile(CONFIG_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as PhotosServerConfig;
    return {
      ...parsed,
      slideshow: parsed.slideshow ?? INITIAL_SLIDESHOW,
    };
  } catch {
    return {
      updatedAt: new Date().toISOString(),
      gatePhotos: INITIAL_GATE_PHOTOS,
      albumPhotos: INITIAL_PHOTOS,
      slideshow: INITIAL_SLIDESHOW,
    };
  }
}

export async function GET() {
  await ensureDirectories();
  const config = await readServerPhotosConfig();
  const localFiles = await scanPublicPhotosDir(PUBLIC_PHOTOS_DIR);

  return NextResponse.json({
    ok: true,
    config,
    localFiles,
    configFilePath: 'data/photosConfig.json',
    publicPhotosDir: 'public/photos/',
  });
}

export async function POST(request: NextRequest) {
  try {
    await ensureDirectories();
    const contentType = request.headers.get('content-type') || '';

    // Case 1: Uploading image file(s) to public/photos/ and returning their /photos/... path
    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const files = formData.getAll('files') as File[];
      const targetSlot = formData.get('slot') as string | null;

      const savedPaths: string[] = [];
      for (const file of files) {
        if (!file || typeof file.arrayBuffer !== 'function') continue;
        const buffer = Buffer.from(await file.arrayBuffer());
        const ext = path.extname(file.name).toLowerCase() || '.jpg';
        const safeBase = path
          .basename(file.name, ext)
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-zA-Z0-9_-]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .toLowerCase();

        const prefix =
          targetSlot === 'music'
            ? 'music'
            : targetSlot === 'slide'
            ? 'slide'
            : targetSlot && targetSlot !== 'album'
            ? `cong-${targetSlot}`
            : 'album';
        const fileName = `${prefix}-${safeBase || 'photo'}-${Date.now().toString().slice(-5)}${ext}`;
        const destPath = path.join(PUBLIC_PHOTOS_DIR, fileName);
        await fs.writeFile(destPath, buffer);
        savedPaths.push(`/photos/${fileName}`);
      }

      const localFiles = await scanPublicPhotosDir(PUBLIC_PHOTOS_DIR);
      return NextResponse.json({
        ok: true,
        savedPaths,
        localFiles,
      });
    }

    // Case 2: Saving updated photo paths (gatePhotos + albumPhotos + slideshow) directly to data/photosConfig.json
    const body = (await request.json()) as Partial<PhotosServerConfig>;
    const current = await readServerPhotosConfig();

    const updatedConfig: PhotosServerConfig = {
      updatedAt: new Date().toISOString(),
      gatePhotos: body.gatePhotos ?? current.gatePhotos,
      albumPhotos: body.albumPhotos ?? current.albumPhotos,
      slideshow: body.slideshow ?? current.slideshow ?? INITIAL_SLIDESHOW,
    };

    await fs.writeFile(CONFIG_FILE_PATH, JSON.stringify(updatedConfig, null, 2) + '\n', 'utf-8');
    const localFiles = await scanPublicPhotosDir(PUBLIC_PHOTOS_DIR);

    return NextResponse.json({
      ok: true,
      config: updatedConfig,
      localFiles,
      savedTo: 'data/photosConfig.json',
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : 'Không thể ghi file cấu hình ảnh trên server',
      },
      { status: 500 }
    );
  }
}
