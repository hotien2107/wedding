import { extractGoogleDriveFileId } from '@/lib/drive';

export type MusicSourceKind =
  | 'builtin'
  | 'youtube'
  | 'soundcloud'
  | 'google-drive'
  | 'direct-audio'
  | 'unsupported';

export interface ParsedMusicSource {
  kind: MusicSourceKind;
  raw: string;
  playableUrl: string;
  youtubeVideoId?: string;
  driveFileId?: string;
  label: string;
  warning?: string;
}

/**
 * Extracts an 11-character YouTube Video ID from standard watch, youtu.be, shorts,
 * embed, live, or music.youtube.com URLs.
 */
export function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const patterns = [
    /(?:youtube\.com\/watch\?(?:[^#&]*&)*v=)([a-zA-Z0-9_-]{11})/i,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/(?:embed|shorts|live|v)\/)([a-zA-Z0-9_-]{11})/i,
  ];

  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

/**
 * Classifies any pasted music URL or local file path so the Slideshow player can play it reliably:
 * - YouTube / YouTube Music links -> Official YouTube Embed audio player
 * - SoundCloud track links -> Official SoundCloud Widget player
 * - Google Drive audio file links -> Next.js streaming proxy (`/api/music?id=...`)
 * - Dropbox share links -> Direct download URL (`raw=1`)
 * - Local files (`/photos/...`) or direct MP3/M4A/WAV/OGG/AAC URLs -> HTML5 `<audio>`
 * - Built-in tracks (`builtin:...`) -> Web Audio API wedding piano synthesizer
 */
export function parseMusicSource(rawInput?: string): ParsedMusicSource {
  const trimmed = (rawInput || '').trim();

  if (!trimmed || trimmed.startsWith('builtin:')) {
    const trackId = trimmed || 'builtin:canon-in-d';
    return {
      kind: 'builtin',
      raw: trackId,
      playableUrl: trackId,
      label: 'Giai điệu đám cưới có sẵn',
    };
  }

  // 1. YouTube / YouTube Music
  const ytId = extractYouTubeVideoId(trimmed);
  if (ytId) {
    const embedUrl = `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=0&loop=1&playlist=${ytId}&controls=0&playsinline=1&enablejsapi=1&rel=0`;
    return {
      kind: 'youtube',
      raw: trimmed,
      playableUrl: embedUrl,
      youtubeVideoId: ytId,
      label: `Nhạc YouTube (ID: ${ytId})`,
    };
  }

  // 2. SoundCloud
  if (/^https?:\/\/(?:www\.|m\.)?soundcloud\.com\/[^/\s]+\/[^/\s]+/i.test(trimmed)) {
    const embedUrl = `https://w.soundcloud.com/player/?url=${encodeURIComponent(
      trimmed
    )}&auto_play=true&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false`;
    return {
      kind: 'soundcloud',
      raw: trimmed,
      playableUrl: embedUrl,
      label: 'Nhạc SoundCloud',
    };
  }

  // 3. Google Drive shared MP3/M4A file
  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return {
      kind: 'google-drive',
      raw: trimmed,
      playableUrl: `/api/music?id=${driveId}`,
      driveFileId: driveId,
      label: `File nhạc Google Drive (ID: ${driveId})`,
    };
  }

  // 4. Unsupported DRM/webpage music platforms
  if (/(?:open\.spotify\.com|zingmp3\.vn|nhaccuatui\.com|music\.apple\.com)/i.test(trimmed)) {
    return {
      kind: 'unsupported',
      raw: trimmed,
      playableUrl: '',
      label: 'Link trang nghe nhạc bị khóa bản quyền phát ngoài',
      warning:
        'Spotify / ZingMP3 / NhacCuaTui / Apple Music chặn phát trực tiếp ngoài ứng dụng. Hãy copy link YouTube, link Google Drive (.mp3) hoặc tải file .mp3 từ máy tính.',
    };
  }

  // 5. Dropbox direct download conversion
  if (/^https?:\/\/(?:www\.)?dropbox\.com\//i.test(trimmed)) {
    const directDropbox = trimmed
      .replace(/[?&]dl=0/gi, (m) => m.replace('dl=0', 'raw=1'))
      .replace(/[?&]dl=1/gi, (m) => m.replace('dl=1', 'raw=1'));
    const finalUrl = directDropbox.includes('raw=1')
      ? directDropbox
      : `${directDropbox}${directDropbox.includes('?') ? '&' : '?'}raw=1`;
    return {
      kind: 'direct-audio',
      raw: trimmed,
      playableUrl: `/api/music?url=${encodeURIComponent(finalUrl)}`,
      label: 'File nhạc Dropbox',
    };
  }

  // 6. Local project file path (`/photos/...` or `public/photos/...` or `song.mp3`)
  if (trimmed.startsWith('public/')) {
    const localPath = '/' + trimmed.slice('public/'.length);
    return {
      kind: 'direct-audio',
      raw: trimmed,
      playableUrl: localPath,
      label: `File nhạc tĩnh (${localPath})`,
    };
  }

  if (trimmed.startsWith('/')) {
    return {
      kind: 'direct-audio',
      raw: trimmed,
      playableUrl: trimmed,
      label: `File nhạc tĩnh (${trimmed})`,
    };
  }

  if (
    !trimmed.startsWith('http://') &&
    !trimmed.startsWith('https://') &&
    /\.(mp3|m4a|wav|ogg|aac)$/i.test(trimmed)
  ) {
    const localPath = `/photos/${trimmed}`;
    return {
      kind: 'direct-audio',
      raw: trimmed,
      playableUrl: localPath,
      label: `File nhạc tĩnh (${localPath})`,
    };
  }

  // 7. Direct HTTP/HTTPS audio URL (.mp3, .m4a, .wav, .ogg, .aac, or CDN link)
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return {
      kind: 'direct-audio',
      raw: trimmed,
      playableUrl: trimmed,
      label: 'Link nhạc trực tiếp (URL Audio)',
    };
  }

  return {
    kind: 'unsupported',
    raw: trimmed,
    playableUrl: '',
    label: 'Định dạng link chưa hợp lệ',
    warning:
      'Vui lòng dán link YouTube, link Google Drive file .mp3, link trực tiếp .mp3 hoặc đường dẫn /photos/ten-file.mp3.',
  };
}
