'use client';

import { useState } from 'react';

export function ProfileAvatar({ name, image, large = false }: { name?: string | null; image?: string | null; large?: boolean }) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const initials = (name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('') || 'U').toUpperCase();
  return (
    <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden border-2 border-ink bg-yellow font-mono font-bold ${large ? 'h-16 w-16 text-xl' : 'h-7 w-7 text-xs'}`} aria-hidden>
      {image && failedImage !== image ? (
        // Google profile images can be hosted on different Google domains.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="h-full w-full object-cover" onError={() => setFailedImage(image)} />
      ) : initials}
    </span>
  );
}
