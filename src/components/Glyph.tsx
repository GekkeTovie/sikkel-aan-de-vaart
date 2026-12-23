import type { ReactNode } from 'react';
import type { GlyphName } from '../engine/types';

const PATHS: Record<GlyphName, ReactNode> = {
  lock: (
    <>
      <path d="M5 21V8M19 21V8M5 11h14M5 16h14M3 8h4M17 8h4M8 21v-2M16 21v-2" />
    </>
  ),
  bread: (
    <>
      <path d="M4 15c0-5 4-8 8-8s8 3 8 8c0 2-2 4-5 4H9c-3 0-5-2-5-4z" />
      <path d="M8 11l2 3M12 9l2 4M16 11l1 2" />
    </>
  ),
  press: (
    <>
      <path d="M5 4h14v6H5zM7 10v10h10V10M9 14h6M9 17h4M17 7h.01" />
    </>
  ),
  church: (
    <>
      <path d="M12 2v5M10 4h4M8 21V11l4-4 4 4v10M6 21h12M11 14h2v4h-2zM16 12l3 2v7M4 21v-7l4-2" />
    </>
  ),
  fish: (
    <>
      <path d="M3 12c3-4 8-5 12-2l5-3v10l-5-3c-4 3-9 2-12-2zM7 11h.01M13 9c-1 1-1 5 0 6" />
    </>
  ),
  mill: (
    <>
      <path d="M12 12L5 5h5v5M12 12l7-7h-5v5M12 12l7 7v-5h-5M12 12l-7 7v-5h5M9.5 21l1-8h3l1 8z" />
    </>
  ),
  cup: (
    <>
      <path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a3 3 0 0 1 0 6h-2M8 3c0 2-2 1.5-2 3.5M12 3c0 2-2 1.5-2 3.5M15.5 3c0 2-2 1.5-2 3.5" />
    </>
  ),
  book: (
    <>
      <path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14M7 9h2M7 12h2M15 9h2M15 12h2" />
    </>
  ),
};

export function Glyph({ name, size = 24 }: { name: GlyphName; size?: number }) {
  return (
    <svg
      className="glyph"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
