'use client';

import { type RefObject, useEffect } from 'react';

/** Whether any of a part is in the window. */
function inSight(part: HTMLElement): boolean {
  const { top, bottom } = part.getBoundingClientRect();
  return top < window.innerHeight && bottom > 0;
}

/**
 * Holds the assembly of the pixel icons (`PixelArt` with `assemble`) of each part of a page until the part comes into
 * sight: a part that waits carries `data-assembly="waiting"`, and `globals.css` keeps the pixels of its icons away until
 * it goes. A part the reader sees already assembles as the page appears, and nothing waits for reduced motion: the
 * server renders every icon whole.
 *
 * Side effects: an `IntersectionObserver` on the parts that still wait.
 *
 * @param parts - The parts, each with icons of its own.
 * @returns A function that lets the parts go and stops watching them.
 */
export function holdAssembly(parts: readonly HTMLElement[]): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const waiting = parts.filter((part) => !inSight(part));

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        delete (target as HTMLElement).dataset.assembly;
        observer.unobserve(target);
      }
    },
    { threshold: 0.3 },
  );
  for (const part of waiting) {
    part.dataset.assembly = 'waiting';
    observer.observe(part);
  }

  return () => {
    observer.disconnect();
    for (const part of waiting) delete part.dataset.assembly;
  };
}

/**
 * The pixel icons of the parts of a block assemble as each part comes into sight, once (see {@link holdAssembly}).
 *
 * @param block - The block.
 * @param selector - What the parts of the block match.
 */
export function useAssemblyInSight(block: RefObject<HTMLElement | null>, selector: string): void {
  useEffect(() => holdAssembly([...(block.current?.querySelectorAll<HTMLElement>(selector) ?? [])]), [block, selector]);
}
