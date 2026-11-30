/**
 * Utility for normalizing wedding photo paths & URLs:
 * - Local paths served by Next.js / React server (`public/photos/...` -> `/photos/...`)
 * - Google Drive share links (`drive.google.com/file/d/{ID}/view`) -> `https://drive.google.com/thumbnail?id={ID}&sz=w1600`
 * - Direct HTTP/HTTPS image URLs
 */

export function isGoogleDriveFolderUrl(input: string): boolean {
  return /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\//i.test(input.trim());
}

export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Do not match Google Drive folder URLs as image file IDs
  if (isGoogleDriveFolderUrl(trimmed)) {
    return null;
  }

  // Never treat local file paths or filenames with extensions as raw Drive IDs
  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('./') ||
    /\.(jpg|jpeg|png|webp|avif|gif)$/i.test(trimmed)
  ) {
    return null;
  }

  // 1. Match /file/d/{FILE_ID} or /d/{FILE_ID}
  const fileDMatch = trimmed.match(/\/(?:file\/)?d\/([a-zA-Z0-9_-]{20,})/);
  if (fileDMatch && fileDMatch[1]) {
    return fileDMatch[1];
  }

  // 2. Match ?id={FILE_ID} or &id={FILE_ID}
  const queryIdMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
  if (queryIdMatch && queryIdMatch[1]) {
    return queryIdMatch[1];
  }

  // 3. Raw Google Drive File ID (25-50 chars, no slashes or dots)
  if (/^[a-zA-Z0-9_-]{25,50}$/.test(trimmed) && !trimmed.startsWith('http')) {
    return trimmed;
  }

  return null;
}

export interface NormalizedImageUrls {
  url: string;
  thumbUrl: string;
  isGoogleDrive: boolean;
  isLocalPath: boolean;
  isDriveFolder: boolean;
  driveFileId: string | null;
}

/**
 * Normalizes a local file path (`/photos/cong-nha-gai.jpg`), Google Drive link, or direct URL.
 */
export function normalizeWeddingImageUrl(rawUrl: string): NormalizedImageUrls {
  let cleaned = rawUrl.trim();

  if (isGoogleDriveFolderUrl(cleaned)) {
    return {
      url: cleaned,
      thumbUrl: cleaned,
      isGoogleDrive: false,
      isLocalPath: false,
      isDriveFolder: true,
      driveFileId: null,
    };
  }

  // Strip `public/` prefix if the user copied a project-relative path like `public/photos/cong-nha-gai.jpg`
  if (cleaned.startsWith('public/')) {
    cleaned = '/' + cleaned.slice('public/'.length);
  } else if (
    !cleaned.startsWith('http://') &&
    !cleaned.startsWith('https://') &&
    !cleaned.startsWith('data:') &&
    !cleaned.startsWith('/') &&
    (cleaned.startsWith('photos/') ||
      cleaned.startsWith('images/') ||
      /\.(jpg|jpeg|png|webp|avif|gif)$/i.test(cleaned))
  ) {
    cleaned = cleaned.includes('/') ? `/${cleaned}` : `/photos/${cleaned}`;
  }

  if (cleaned.startsWith('/')) {
    return {
      url: cleaned,
      thumbUrl: cleaned,
      isGoogleDrive: false,
      isLocalPath: true,
      isDriveFolder: false,
      driveFileId: null,
    };
  }

  const driveId = extractGoogleDriveFileId(cleaned);
  if (driveId) {
    return {
      url: `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`,
      thumbUrl: `https://drive.google.com/thumbnail?id=${driveId}&sz=w1000`,
      isGoogleDrive: true,
      isLocalPath: false,
      isDriveFolder: false,
      driveFileId: driveId,
    };
  }

  return {
    url: cleaned,
    thumbUrl: cleaned,
    isGoogleDrive: false,
    isLocalPath: false,
    isDriveFolder: false,
    driveFileId: null,
  };
}

/**
 * Extracts multiple image file paths or URLs from a multi-line, space-separated, or comma-separated text block.
 */
export function parseBatchImageUrls(multilineInput: string): NormalizedImageUrls[] {
  const tokens = multilineInput
    .split(/[\r\n,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const results: NormalizedImageUrls[] = [];

  for (const token of tokens) {
    if (isGoogleDriveFolderUrl(token)) continue;

    const isUrl = token.startsWith('http://') || token.startsWith('https://');
    const isLocalFile =
      token.startsWith('/') ||
      token.startsWith('public/') ||
      token.startsWith('photos/') ||
      /\.(jpg|jpeg|png|webp|avif|gif)$/i.test(token);
    const driveId = extractGoogleDriveFileId(token);

    if (!isUrl && !isLocalFile && !driveId) continue;

    const normalized = normalizeWeddingImageUrl(token);
    const dedupeKey = normalized.driveFileId || normalized.url;
    if (!seen.has(dedupeKey)) {
      seen.add(dedupeKey);
      results.push(normalized);
    }
  }

  return results;
}
