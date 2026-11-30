'use client';

import React, { useState, useEffect } from 'react';
import { extractGoogleDriveFileId } from '@/lib/drive';
import { ImageOff, ExternalLink } from 'lucide-react';

interface SmartWeddingImageProps {
  src: string;
  alt: string;
  className?: string;
  size?: 'thumb' | 'full';
  priority?: boolean;
  showErrorHint?: boolean;
}

/**
 * Resilient image component for wedding photos:
 * - Always applies `referrerPolicy="no-referrer"` so Google Drive / Google Photos CDNs never return 403 Forbidden.
 * - For Google Drive images, automatically cascades through 3 official Google endpoints if one fails:
 *   1. `https://drive.google.com/thumbnail?id={ID}&sz=w{WIDTH}` (Warms up Drive thumbnail cache & redirects)
 *   2. `https://lh3.googleusercontent.com/d/{ID}=w{WIDTH}` (Direct Google usercontent CDN)
 *   3. `https://drive.google.com/uc?export=view&id={ID}` (Fallback Drive view endpoint)
 * - Works reliably inside any flex, grid, or fixed-aspect container without collapsing to 0px height.
 */
export function SmartWeddingImage({
  src,
  alt,
  className = 'h-full w-full object-cover',
  size = 'full',
  priority = false,
  showErrorHint = false,
}: SmartWeddingImageProps) {
  const driveId = React.useMemo(() => extractGoogleDriveFileId(src), [src]);
  const widthParam = size === 'thumb' ? 'w1000' : 'w1600';

  // Candidate URLs to try in order
  const candidates = React.useMemo(() => {
    if (!src) return [];
    if (!driveId) return [src];

    return [
      `https://drive.google.com/thumbnail?id=${driveId}&sz=${widthParam}`,
      `https://lh3.googleusercontent.com/d/${driveId}=${widthParam}`,
      `https://drive.google.com/uc?export=view&id=${driveId}`,
    ];
  }, [src, driveId, widthParam]);

  const [attemptIdx, setAttemptIdx] = useState<number>(0);
  const [allFailed, setAllFailed] = useState<boolean>(false);

  useEffect(() => {
    setAttemptIdx(0);
    setAllFailed(false);
  }, [src, driveId]);

  const currentSrc = candidates[attemptIdx] || src;

  const handleError = () => {
    if (attemptIdx + 1 < candidates.length) {
      setAttemptIdx((prev) => prev + 1);
    } else {
      setAllFailed(true);
    }
  };

  if (allFailed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#F5F0E8] p-4 text-center text-xs text-[#9A8C76]">
        <ImageOff className="h-7 w-7 text-[#C97B63] mb-2" aria-hidden="true" />
        <p className="font-semibold text-[#3A322A]">Không tải được ảnh này</p>
        {driveId ? (
          <>
            <p className="mt-1 text-[11px] leading-snug text-[#9A8C76]">
              Hãy kiểm tra ảnh hoặc thư mục trên Google Drive đã bật quyền{' '}
              <strong className="text-[#3A322A]">&ldquo;Bất kỳ ai có đường liên kết&rdquo;</strong> chưa.
            </p>
            {showErrorHint && (
              <a
                href={`https://drive.google.com/file/d/${driveId}/view`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#C97B63] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#3A322A]"
              >
                <span>Mở kiểm tra trên Drive</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </>
        ) : (
          <code className="mt-1 max-w-full truncate text-[10px]">{src}</code>
        )}
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={handleError}
      className={className}
    />
  );
}
