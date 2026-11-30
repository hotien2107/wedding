/**
 * Utility for normalizing wedding photo paths & URLs:
 * - Local paths served by Next.js / React server (`public/photos/...` -> `/photos/...`)
 * - Google Drive share links (`drive.google.com/file/d/{ID}/view`) -> `https://lh3.googleusercontent.com/d/{ID}=w1600`
 * - Direct HTTP/HTTPS image URLs
 */

export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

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
  driveFileId: string | null;
}

/**
 * Normalizes a local file path (`/photos/cong-nha-gai.jpg`), Google Drive link, or direct URL.
 */
export function normalizeWeddingImageUrl(rawUrl: string): NormalizedImageUrls {
  let cleaned = rawUrl.trim();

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
    // If user typed `cong-nha-gai.jpg`, default to `/photos/cong-nha-gai.jpg`
    cleaned = cleaned.includes('/') ? `/${cleaned}` : `/photos/${cleaned}`;
  }

  if (cleaned.startsWith('/')) {
    return {
      url: cleaned,
      thumbUrl: cleaned,
      isGoogleDrive: false,
      isLocalPath: true,
      driveFileId: null,
    };
  }

  const driveId = extractGoogleDriveFileId(cleaned);
  if (driveId) {
    return {
      url: `https://lh3.googleusercontent.com/d/${driveId}=w1600`,
      thumbUrl: `https://lh3.googleusercontent.com/d/${driveId}=w800`,
      isGoogleDrive: true,
      isLocalPath: false,
      driveFileId: driveId,
    };
  }

  return {
    url: cleaned,
    thumbUrl: cleaned,
    isGoogleDrive: false,
    isLocalPath: false,
    driveFileId: null,
  };
}

/**
 * Extracts multiple image file paths or URLs from a multi-line or comma-separated text block.
 */
export function parseBatchImageUrls(multilineInput: string): NormalizedImageUrls[] {
  const lines = multilineInput
    .split(/[\r\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const results: NormalizedImageUrls[] = [];

  for (const token of lines) {
    const isUrl = token.startsWith('http://') || token.startsWith('https://');
    const isLocalFile =
      token.startsWith('/') ||
      token.startsWith('public/') ||
      token.startsWith('photos/') ||
      /\.(jpg|jpeg|png|webp|avif|gif)$/i.test(token);
    const driveId = extractGoogleDriveFileId(token);

    if (!isUrl && !isLocalFile && !driveId) continue;

    const normalized = normalizeWeddingImageUrl(token);
    if (!seen.has(normalized.url)) {
      seen.add(normalized.url);
      results.push(normalized);
    }
  }

  return results;
}
