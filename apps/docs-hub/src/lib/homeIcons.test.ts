import { readFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { holdAssembly } from '../components/home/assemblyInSight';

const read = (file: string) => readFileSync(path.resolve(__dirname, '..', file), 'utf8');

/** A card of the page: where it stands in the window, and the state the styles read. */
const card = (top: number, height = 60) => ({
  dataset: {} as Record<string, string>,
  getBoundingClientRect: () => ({ top, bottom: top + height }),
});
type Card = ReturnType<typeof card>;

/** The observers the page made, with a way to bring a card into their sight. */
const observers: {
  seen: Set<Card>;
  options: { threshold: number };
  show: (part: Card, isIntersecting?: boolean) => void;
}[] = [];
const hold = (...cards: Card[]) => holdAssembly(cards as unknown as HTMLElement[]);

describe('the icons of the main page', () => {
  let lessMotion = false;

  beforeEach(() => {
    observers.length = 0;
    lessMotion = false;
    vi.stubGlobal('window', { innerHeight: 800, matchMedia: () => ({ matches: lessMotion }) });
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        seen = new Set<Card>();
        constructor(
          private readonly callback: (entries: { target: Card; isIntersecting: boolean }[]) => void,
          readonly options: { threshold: number },
        ) {
          observers.push(this);
        }
        observe = (part: Card) => this.seen.add(part);
        unobserve = (part: Card) => this.seen.delete(part);
        disconnect = () => this.seen.clear();
        show = (part: Card, isIntersecting = true) =>
          this.seen.has(part) && this.callback([{ target: part, isIntersecting }]);
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  // They used to fly from the plate of the hero to the board, across the card of Payments between the two, and its
  // words could not be read under them
  it('assemble where they stand: nothing flies across the page', () => {
    const page = read('app/(default)/(home)/page.tsx');
    for (const source of [page, read('components/home/HeroPlate.tsx'), read('components/home/EcosystemBoard.tsx')]) {
      expect(source).not.toMatch(/handoff/i);
    }
    expect(read('components/home/HeroPlate.tsx')).toMatch(/<PixelArt[^>]*\bassemble\b/);
    expect(read('components/home/EcosystemBoard.tsx')).toMatch(/<PixelArt[^>]*\bassemble\b/);
    expect(read('components/home/EcosystemBoard.tsx')).toContain("useAssemblyInSight(boardRef, '[data-node]');");
  });

  it('wait below the window and assemble as their card comes into sight, once', () => {
    const [first, second, third] = [card(500), card(900), card(1500)];
    hold(first, second, third);
    // The card the reader sees as the page opens assembles with it
    expect([first, second, third].map(({ dataset }) => dataset.assembly)).toEqual([undefined, 'waiting', 'waiting']);

    const [observer] = observers;
    observer!.show(second, false);
    expect(second.dataset.assembly).toBe('waiting');
    observer!.show(second);
    expect(second.dataset.assembly).toBeUndefined();
    expect(third.dataset.assembly).toBe('waiting');
    // It assembles once: a card seen is watched no more
    expect([...observer!.seen]).toEqual([third]);
  });

  it('wait above the window too, for a page opened at one of its parts', () => {
    const [passed, seen] = [card(-400), card(-20)];
    hold(passed, seen);
    expect(passed.dataset.assembly).toBe('waiting');
    expect(seen.dataset.assembly).toBeUndefined();
  });

  it('stand whole for a reader who asks for less motion, and once the page is gone', () => {
    lessMotion = true;
    const still = card(900);
    hold(still);
    expect(still.dataset.assembly).toBeUndefined();
    expect(observers).toHaveLength(0);

    lessMotion = false;
    const waiting = card(900);
    const release = hold(waiting);
    expect(waiting.dataset.assembly).toBe('waiting');
    release();
    expect(waiting.dataset.assembly).toBeUndefined();
    expect(observers[0]!.seen.size).toBe(0);
  });

  // An animation taken away and given back starts from its first frame: the pixels wait unseen, then fly in
  it('have no pixels while they wait', () => {
    expect(read('app/globals.css')).toMatch(
      /\[data-assembly='waiting'\] \.tuwa-pixel-art--assemble rect \{\s*animation: none;\s*opacity: 0;\s*\}/,
    );
  });
});
