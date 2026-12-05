// @vitest-environment jsdom
// Mounted-App checks: world slides, FLIP into dish detail, hotspots,
// cart qty/totals, panels, autoplay, mailto checkout, keyboard, drag.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act, cleanup, within } from '@testing-library/react';
import App from '../src/App';

function stubMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    value: vi.fn().mockImplementation((q: string) => ({
      matches: false,
      media: q,
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() {
        return false;
      },
    })),
    writable: true,
    configurable: true,
  });
}

const worldTitle = (c: HTMLElement) => c.querySelector('.col-title')?.textContent ?? '';
const worldCounter = (c: HTMLElement) => c.querySelector('.col-pager .count')?.textContent ?? '';
const cartBadge = () => within(screen.getByLabelText('Open cart')).getByText(/\d+/).textContent;
const panel = () => document.querySelector('.panel') as HTMLElement;

beforeEach(() => {
  vi.useFakeTimers();
  stubMatchMedia();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('world scene', () => {
  it('renders the header: wordmark, nav, Reserve, empty cart', () => {
    const { container } = render(<App />);
    expect(screen.getByText('SUSHI VERSE')).toBeTruthy();
    const nav = screen.getByLabelText('Main navigation');
    for (const label of ['Menu', 'Craft', 'World', 'Experience']) {
      expect(within(nav).getByText(label)).toBeTruthy();
    }
    expect(screen.getByText('Reserve')).toBeTruthy();
    expect(cartBadge()).toBe('0');
    expect(container.querySelector('.col-title')).toBeTruthy();
  });

  it('opens on Salmon: title, slogan, featured dish, counter, 3 thumbs', () => {
    const { container } = render(<App />);
    expect(worldTitle(container)).toContain('Salmon');
    expect(worldTitle(container)).toContain('Freshness');
    expect(container.querySelector('.col-slogan')?.textContent).toBe('Freshness in every bite.');
    expect(container.querySelector('.dish-cap .fn')?.textContent).toBe('Salmon Nigiri');
    expect(container.querySelector('.dish-cap .fp')?.textContent).toBe('320.000₫');
    expect(container.querySelector('.dish-cap .fv')?.textContent).toContain('Tap the dish');
    expect(worldCounter(container).replace(/\s+/g, ' ')).toContain('01 / 05');
    expect(container.querySelectorAll('.col-thumbs .thumb')).toHaveLength(3);
    expect(container.querySelector('.giant-col')?.textContent).toBe('SALMON');
  });

  it('next arrow slides to Crimson; prev from Salmon wraps to Tokyo', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByLabelText('Next world'));
    expect(worldTitle(container)).toContain('Crimson');
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    fireEvent.click(screen.getByLabelText('Previous world'));
    expect(worldTitle(container)).toContain('Salmon');
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    fireEvent.click(screen.getByLabelText('Previous world'));
    expect(worldTitle(container)).toContain('Tokyo');
    expect(worldCounter(container).replace(/\s+/g, ' ')).toContain('05 / 05');
  });

  it('drag left advances a world', () => {
    const { container } = render(<App />);
    const scene = container.querySelector('#sceneCol')!;
    // jsdom has no PointerEvent constructor, so dispatch MouseEvents
    // typed as pointerdown/pointerup via fireEvent (which wraps in
    // act, so React flushes the world switch before we assert).
    // The engine only reads clientX.
    fireEvent(scene, new window.MouseEvent('pointerdown', { clientX: 500, bubbles: true }));
    fireEvent(scene, new window.MouseEvent('pointerup', { clientX: 300, bubbles: true }));
    expect(worldTitle(container)).toContain('Crimson');
  });

  it('ArrowRight advances a world; Escape closes a panel', () => {
    const { container } = render(<App />);
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(worldTitle(container)).toContain('Crimson');
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    fireEvent.click(within(screen.getByLabelText('Main navigation')).getByText('Craft'));
    expect(panel().classList.contains('open')).toBe(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(panel().classList.contains('open')).toBe(false);
  });

  it('autoplay advances after 5s, and pauses while a panel is open', () => {
    const { container } = render(<App />);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(worldTitle(container)).toContain('Crimson');
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    fireEvent.click(within(screen.getByLabelText('Main navigation')).getByText('Craft'));
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(worldTitle(container)).toContain('Crimson');
  });
});

describe('panels', () => {
  it('Menu panel lists all 15 dishes with prices', () => {
    render(<App />);
    fireEvent.click(within(screen.getByLabelText('Main navigation')).getByText('Menu'));
    expect(panel().classList.contains('open')).toBe(true);
    expect(panel().querySelector('.col-list .col-row .tone')).toBeTruthy();
    expect(panel().querySelectorAll('.col-row .tone')).toHaveLength(15);
    expect(screen.getByText('Omakase · 18 Pieces')).toBeTruthy();
    expect(screen.getByText('1.800.000₫ →')).toBeTruthy();
  });

  it('Craft panel shows the three steps and the stats', () => {
    render(<App />);
    fireEvent.click(within(screen.getByLabelText('Main navigation')).getByText('Craft'));
    // Scope to the panel: "The rice" also appears as a hotspot label
    // in the (hidden) detail scene.
    expect(within(panel()).getByText(/From the sea to/)).toBeTruthy();
    expect(within(panel()).getByText('Selecting the fish')).toBeTruthy();
    expect(within(panel()).getByText('The rice')).toBeTruthy();
    expect(within(panel()).getByText('The knife')).toBeTruthy();
    expect(within(panel()).getByText('2°C')).toBeTruthy();
    expect(within(panel()).getByText('90s')).toBeTruthy();
  });

  it('World panel lists 5 worlds plus Emerald coming soon; Tokyo row enters Tokyo', () => {
    const { container } = render(<App />);
    fireEvent.click(within(screen.getByLabelText('Main navigation')).getByText('World'));
    expect(panel().querySelectorAll('.col-row')).toHaveLength(6);
    expect(screen.getByText('Coming soon')).toBeTruthy();
    fireEvent.click(screen.getByText('Tokyo'));
    expect(worldTitle(container)).toContain('Tokyo');
  });

  it('Experience panel describes counter, belt and room', () => {
    render(<App />);
    fireEvent.click(within(screen.getByLabelText('Main navigation')).getByText('Experience'));
    expect(screen.getByText(/Dine inside/)).toBeTruthy();
    expect(screen.getByText('The counter')).toBeTruthy();
    expect(screen.getByText('The belt')).toBeTruthy();
    expect(screen.getByText('The room')).toBeTruthy();
  });

  it('Reserve panel shows sittings and a reserve email link', () => {
    render(<App />);
    fireEvent.click(screen.getByText('Reserve'));
    // Scope to the panel: "Reserve" also labels the header button.
    // (The h2 splits its text across an <em>, so assert on textContent.)
    expect(panel().querySelector('h2')?.textContent).toContain('Reserve your evening');
    expect(within(panel()).getByText('The Counter')).toBeTruthy();
    const link = within(panel()).getByText('reserve@sushiverse.example');
    expect(link.closest('a')?.getAttribute('href')).toBe('mailto:reserve@sushiverse.example');
  });
});

describe('dish detail + cart', () => {
  function openTempuraEbi() {
    render(<App />);
    fireEvent.click(within(screen.getByLabelText('Main navigation')).getByText('Menu'));
    fireEvent.click(screen.getByText('Tempura Ebi'));
  }

  it('menu row opens the dish detail with 4 hotspots and 4 spec rows', () => {
    openTempuraEbi();
    expect(document.querySelector('#sceneDetail .detail-name')?.textContent).toBe('Tempura Ebi');
    expect(document.querySelector('#sceneDetail .detail-price span')?.textContent).toBe('420.000₫');
    expect(document.querySelectorAll('#hotspots .hotspot')).toHaveLength(4);
    expect(document.querySelectorAll('#hotspots .hs-label')).toHaveLength(4);
    expect(document.querySelector('#hotspots .hs-label b')?.textContent).toBe('The batter');
    expect(document.querySelectorAll('#sceneDetail .spec-row')).toHaveLength(4);
    expect(document.querySelector('#sceneDetail .detail-desc')?.textContent).toContain('ninety seconds');
  });

  it('Add to order opens the cart with the dish and total; qty math works', () => {
    openTempuraEbi();
    fireEvent.click(screen.getByText('Add to order'));
    expect(cartBadge()).toBe('1');
    expect(document.querySelector('.drawer')?.classList.contains('open')).toBe(true);
    expect(document.querySelector('.drawer .ci .nm')?.textContent).toBe('Tempura Ebi');
    expect(document.querySelector('.drawer .total-row .t')?.textContent).toBe('420.000₫');
    expect(screen.getByText('Tempura Ebi added to your order')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Increase quantity'));
    expect(document.querySelector('.drawer .total-row .t')?.textContent).toBe('840.000₫');
    expect(document.querySelector('.drawer .qty output')?.textContent).toBe('2');
    expect(cartBadge()).toBe('2');
    fireEvent.click(screen.getByLabelText('Decrease quantity'));
    expect(document.querySelector('.drawer .total-row .t')?.textContent).toBe('420.000₫');
    fireEvent.click(screen.getByText('Remove'));
    expect(screen.getByText(/Your order is empty/)).toBeTruthy();
    expect(document.querySelector('.drawer .total-row .t')?.textContent).toBe('0₫');
  });

  it('checkout button is present and clicking it does not throw', () => {
    openTempuraEbi();
    fireEvent.click(screen.getByText('Add to order'));
    const btn = screen.getByText('Send order request');
    expect(() => fireEvent.click(btn)).not.toThrow();
  });

  it('Back returns to the world scene', () => {
    openTempuraEbi();
    // Flush the pending rAF from openDish's showScene first: without
    // this it would re-add 'shown' to the detail scene after Back
    // removes it.
    act(() => {
      vi.advanceTimersByTime(100);
    });
    fireEvent.click(screen.getByText(/Back to the world/));
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(document.querySelector('#sceneCol')?.classList.contains('shown')).toBe(true);
    expect(document.querySelector('#sceneDetail')?.classList.contains('shown')).toBe(false);
  });

  it('thumb click flies the dish into the detail scene (real timers)', async () => {
    vi.useRealTimers();
    const { container } = render(<App />);
    fireEvent.click(screen.getByLabelText('View details of Salmon Nigiri'));
    // The preload fallback resolves after ~1.2s, then the 1.4s flight runs.
    await waitFor(
      () => expect(document.querySelector('.fly-clone')).not.toBeNull(),
      { timeout: 4000 },
    );
    // The detail image src is set synchronously by fillDetailImgs once
    // the preloads resolve — no rAF timing involved (the 'shown' class
    // depends on requestAnimationFrame, which proved flaky across runs).
    // The detail image is the portrait blend (3:4 crop), not the square
    // dish photo — same as BAGVERSE's separate portrait blend files.
    await waitFor(
      () => expect(document.querySelector('#detailImg')?.getAttribute('src')).toContain('salmon-nigiri-blend.webp'),
      { timeout: 8000 },
    );
    expect(document.querySelector('#sceneDetail .detail-name')?.textContent).toBe('Salmon Nigiri');
    await waitFor(
      () => expect(document.querySelector('.fly-clone')).toBeNull(),
      { timeout: 8000 },
    );
    expect(container.querySelector('.col-title')).toBeTruthy();
  }, 15000);
});
