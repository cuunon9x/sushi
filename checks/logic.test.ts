// Pure-logic checks: catalog integrity, store reducer, cart math,
// formatting and geometry helpers. No DOM needed.
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORLDS, DISHES, SOON, dishById, worldById } from '../src/data/catalog';
import { fmt } from '../src/lib/format';
import { containRect, aspectBox, aspectBoxFit, bannerDishRect } from '../src/lib/geometry';
import {
  initialState,
  cartList,
  cartCount,
  cartTotal,
  checkoutHref,
} from '../src/state/store';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets');

describe('catalog', () => {
  it('has 5 open worlds and 15 dishes', () => {
    expect(WORLDS).toHaveLength(5);
    expect(DISHES).toHaveLength(15);
    expect(WORLDS.map((w) => w.id)).toEqual(['salmon', 'crimson', 'golden', 'midnight', 'tokyo']);
  });

  it('each world lists exactly 3 dishes, all resolving', () => {
    for (const w of WORLDS) {
      expect(w.dishes).toHaveLength(3);
      for (const id of w.dishes) {
        const d = dishById(id);
        expect(d, `${id} resolves`).toBeDefined();
        expect(d!.world).toBe(w.id);
      }
    }
  });

  it('every dish has a positive VND price and 4 specs', () => {
    for (const d of DISHES) {
      expect(d.price).toBeGreaterThan(0);
      expect(d.specs).toHaveLength(4);
      expect(d.desc.length).toBeGreaterThan(20);
    }
  });

  it('the omakase set is 1.800.000₫ and tagged for two', () => {
    const o = dishById('omakase')!;
    expect(o.price).toBe(1800000);
    expect(o.tag).toBe('For Two');
    expect(o.world).toBe('tokyo');
  });

  it('every dish has 4 hotspot notes with 0..1 coordinates', () => {
    for (const d of DISHES) {
      expect(d.notes).toHaveLength(4);
      for (const n of d.notes) {
        expect(n.x).toBeGreaterThanOrEqual(0);
        expect(n.x).toBeLessThanOrEqual(1);
        expect(n.y).toBeGreaterThanOrEqual(0);
        expect(n.y).toBeLessThanOrEqual(1);
        expect(['l', 'r']).toContain(n.side);
        expect(n.k.length).toBeGreaterThan(0);
        expect(n.p.length).toBeGreaterThan(10);
      }
    }
  });

  it('every referenced image file exists on disk', () => {
    const files = new Set<string>();
    for (const w of WORLDS) {
      for (const f of [w.banner, w.hero, w.floatImg]) files.add(f);
      expect(w.bannerNat).toEqual([1920, 1280]);
      expect(w.dishBox[0]).toBeLessThan(w.dishBox[2]);
      expect(w.dishBox[1]).toBeLessThan(w.dishBox[3]);
    }
    for (const d of DISHES) {
      for (const f of [d.img, d.full, d.blend]) files.add(f);
    }
    // 25 original files + 15 portrait blend files (one per dish).
    expect(files.size).toBe(40);
    for (const f of files) {
      expect(existsSync(join(ASSETS, f)), `${f} exists`).toBe(true);
    }
  });

  it('Emerald is coming soon only, not an open world', () => {
    expect(worldById('emerald')).toBeUndefined();
    expect(SOON).toHaveLength(1);
    expect(SOON[0].full).toBe('Emerald');
  });

  it('researched dish names are present', () => {
    for (const id of ['tempura-ebi', 'hokkaido-uni', 'miyazaki-a5', 'spider-maki', 'hamachi-ponzu']) {
      expect(dishById(id), id).toBeDefined();
    }
  });

  it('world slogans match the Reel taglines', () => {
    expect(worldById('salmon')!.slogan).toBe('Freshness in every bite.');
    expect(worldById('crimson')!.slogan).toBe('Bold. Pure. Unforgettable.');
    expect(worldById('golden')!.slogan).toBe('The golden crunch.');
    expect(worldById('midnight')!.slogan).toBe('Darkness never tasted better.');
    expect(worldById('tokyo')!.slogan).toBe('The essence of Japan.');
  });
});

describe('fmt', () => {
  it('formats VND the Vietnamese way', () => {
    expect(fmt(320000)).toBe('320.000₫');
    expect(fmt(1800000)).toBe('1.800.000₫');
    expect(fmt(0)).toBe('0₫');
  });
});

describe('geometry', () => {
  it('containRect centres the image inside the frame', () => {
    const r = containRect({ left: 0, top: 0, width: 400, height: 600 }, { naturalWidth: 1600, naturalHeight: 1600 });
    expect(r).toEqual({ left: 0, top: 100, width: 400, height: 400 });
  });

  it('containRect returns the frame when the image is unknown', () => {
    const frame = { left: 10, top: 20, width: 300, height: 200 };
    expect(containRect(frame, null)).toEqual(frame);
  });

  it('aspectBox expands a rect to the image aspect, centred', () => {
    const r = aspectBox({ left: 100, top: 100, width: 200, height: 100 }, { naturalWidth: 1600, naturalHeight: 1600 });
    expect(r.width).toBe(200);
    expect(r.height).toBe(200);
    expect(r.left).toBe(100);
    expect(r.top).toBe(50);
  });

  it('aspectBoxFit fits the image aspect inside a rect, centred', () => {
    // Portrait photo (3:4) inside a square dish rect: the largest portrait
    // box that fits is 150x200, centred — it never grows past the rect.
    const r = aspectBoxFit({ left: 100, top: 100, width: 200, height: 200 }, { naturalWidth: 1200, naturalHeight: 1600 });
    expect(r.width).toBe(150);
    expect(r.height).toBe(200);
    expect(r.left).toBe(125);
    expect(r.top).toBe(100);
    // A wide dish rect: the fit is bounded by the height, so the photo
    // lands small on the plate instead of expanding past it.
    const w = aspectBoxFit({ left: 0, top: 0, width: 390, height: 290 }, { naturalWidth: 1200, naturalHeight: 1600 });
    expect(w.width).toBeCloseTo(217.5, 5);
    expect(w.height).toBe(290);
    expect(w.left).toBeCloseTo(86.25, 5);
    expect(w.top).toBe(0);
  });

  it('bannerDishRect locates the dish box inside a cover banner', () => {
    // 1920x1280 banner painted cover into a 1920x900 layer at rest scale 1.03:
    // cover scale = max(1920/1920, 900/1280) * 1.03 = 1.03; painted 1977.6 x 1318.4,
    // centred -> ox = -28.8, oy = -209.2. dishBox [0.52,0.45,0.99,0.9].
    // The painted dish runs 9px past the layer's right edge and 77px
    // past its bottom (the 1.03 overscan), so the visible rect is the
    // intersection with the layer — that is what the flight and the tap
    // zone must track.
    const r = bannerDishRect(
      { bannerNat: [1920, 1280], dishBox: [0.52, 0.45, 0.99, 0.9] },
      { left: 0, top: 0, width: 1920, height: 900 },
      null,
    );
    expect(r.left).toBeCloseTo(-28.8 + 0.52 * 1977.6, 0);
    expect(r.top).toBeCloseTo(-209.2 + 0.45 * 1318.4, 0);
    expect(r.width).toBeCloseTo(1920 - (-28.8 + 0.52 * 1977.6), 0);
    expect(r.height).toBeCloseTo(900 - (-209.2 + 0.45 * 1318.4), 0);
  });

  it('bannerDishRect clamps the dish to the visible layer on a portrait phone', () => {
    // 390x852 phone, banner 1920x1280 cover (imgEl null -> object-position
    // defaults to centred): the SALMON dish [0.56,0.65,0.98,0.89] paints
    // 553px wide starting at x 274 and runs off the right edge, so the
    // visible dish is only the 116px slice inside the layer — the flight
    // must start from that, not from a square hanging off the screen.
    // (On the real phone object-position is 80%, which puts the same
    // dish at x -4 with a 390px visible slice; the clamp is identical.)
    const r = bannerDishRect(
      { bannerNat: [1920, 1280], dishBox: [0.56, 0.65, 0.98, 0.89] },
      { left: 0, top: 0, width: 390, height: 852 },
      null,
    );
    expect(r.left).toBeCloseTo(274, 0);
    expect(r.top).toBeCloseTo(558, 0);
    expect(r.width).toBeCloseTo(116, 0);
    expect(r.height).toBeCloseTo(211, 0);
  });

  it('bannerDishRect returns an empty rect for a zero-width layer', () => {
    const r = bannerDishRect(
      { bannerNat: [1920, 1280], dishBox: [0.52, 0.45, 0.99, 0.9] },
      { left: 0, top: 0, width: 0, height: 0 },
      null,
    );
    expect(r).toEqual({ left: 0, top: 0, width: 0, height: 0 });
  });
});

describe('store + cart', () => {
  it('initial state starts on the Salmon world', () => {
    expect(initialState.worldIndex).toBe(0);
    expect(initialState.view).toBe('world');
    expect(initialState.cart).toEqual({});
    expect(initialState.panel).toBeNull();
  });

  it('cartList / cartCount / cartTotal add up', () => {
    const cart = { 'salmon-nigiri': 2, omakase: 1 };
    expect(cartList(cart)).toHaveLength(2);
    expect(cartCount(cart)).toBe(3);
    expect(cartTotal(cart)).toBe(2 * 320000 + 1800000);
  });

  it('checkoutHref builds a mailto: to the omakase address', () => {
    const href = checkoutHref({ 'salmon-nigiri': 1, 'tempura-ebi': 2 })!;
    expect(href.startsWith('mailto:omakase@sushiverse.example?subject=')).toBe(true);
    const body = decodeURIComponent(href.split('body=')[1]);
    expect(body).toContain('Salmon Nigiri (Salmon) x1: 320.000₫');
    expect(body).toContain('Tempura Ebi (Golden) x2: 840.000₫');
    expect(body).toContain('Total: 1.160.000₫');
    expect(body).toContain('Full name:');
  });

  it('checkoutHref is null for an empty cart', () => {
    expect(checkoutHref({})).toBeNull();
  });
});
