import { useLayoutEffect, useRef, type RefObject } from 'react';
import { WORLDS, DISHES, type World, type Dish } from '../data/catalog';
import { asset } from '../lib/assets';
import { fmt } from '../lib/format';
import type { NatSize } from '../lib/geometry';

export interface DishDetailSceneRefs {
  sceneRef: RefObject<HTMLElement | null>;
  frameRef: RefObject<HTMLDivElement | null>;
  detailImgRef: RefObject<HTMLImageElement | null>;
  detailAmbRef: RefObject<HTMLImageElement | null>;
  detailHaloRef: RefObject<HTMLImageElement | null>;
  detailBgRef: RefObject<HTMLImageElement | null>;
  hotspotsRef: RefObject<HTMLDivElement | null>;
}

const FIRST = DISHES[0];

/**
 * Dish detail scene. Text content is rendered from `dish`; the photographs
 * (<img> srcs) are rendered with CONSTANT initial srcs and changed
 * imperatively by the App (fillDetail) after preload+decode — exactly like
 * the BAGVERSE build, so a src swap never races a flight measurement.
 *
 * Hotspot dots/labels are rendered from dish.notes; layoutHotspots()
 * (ported from the BAGVERSE build) pins each dot to its part of the dish by
 * mapping the note's 0..1 coordinates through the rendered
 * object-fit:contain content box, and places the labels outside the
 * photograph, spread vertically with a clear gap and clear of the corner
 * blocks. It runs after every dish change and on resize.
 */
export function DishDetailScene({
  dish,
  world,
  onBack,
  onAddToCart,
  refs,
  curNatRef,
  layoutRef,
}: {
  dish: Dish;
  world: World;
  onBack: () => void;
  onAddToCart: () => void;
  refs: DishDetailSceneRefs;
  curNatRef: RefObject<NatSize | null>;
  layoutRef: RefObject<(() => void) | null>;
}) {
  const notes = dish.notes;
  const frameRef = refs.frameRef;
  const detailImgRef = refs.detailImgRef;
  const hotspotsRef = refs.hotspotsRef;
  const sceneRef = refs.sceneRef;
  const layoutFnRef = useRef<() => void>(() => {});

  layoutFnRef.current = () => {
    const frame = frameRef.current;
    const img = detailImgRef.current;
    const hotspotsEl = hotspotsRef.current;
    const scene = sceneRef.current;
    if (!frame || !img || !hotspotsEl || !scene) return;
    const nw = curNatRef.current ? curNatRef.current.w : img.naturalWidth;
    const nh = curNatRef.current ? curNatRef.current.h : img.naturalHeight;
    if (!nw || !nh || !notes.length) return;
    const fr = frame.getBoundingClientRect();
    if (!fr.width) return;
    const s = Math.min(fr.width / nw, fr.height / nh);
    const w = nw * s;
    const h = nh * s;
    const ox = (fr.width - w) / 2;
    const oy = (fr.height - h) / 2;
    const dots = hotspotsEl.querySelectorAll<HTMLElement>('.hotspot');
    const labels = hotspotsEl.querySelectorAll<HTMLElement>('.hs-label');
    const lines = hotspotsEl.querySelectorAll<SVGPolylineElement>('polyline');
    const svg = hotspotsEl.querySelector<SVGSVGElement>('#hsSvg');
    if (svg) svg.setAttribute('viewBox', `0 0 ${fr.width} ${fr.height}`);
    const q = (sel: string) => scene.querySelector(sel)?.getBoundingClientRect();
    const zones: Record<'l' | 'r', (DOMRect | undefined)[]> = {
      l: [q('.d-topleft'), q('.d-specs')],
      r: [q('.d-topright'), q('.d-buy')],
    };
    const GAP = 20;
    interface Info {
      i: number;
      side: 'l' | 'r';
      dx: number;
      dy: number;
      lh: number;
      top: number;
      minTop: number;
      maxBottom: number;
    }
    const info: Info[] = [];
    const perSide: Record<'l' | 'r', Info[]> = { l: [], r: [] };
    for (let i = 0; i < notes.length; i++) {
      const n = notes[i];
      const dx = ox + n.x * w;
      const dy = oy + n.y * h;
      const dot = dots[i];
      const lab = labels[i];
      if (!dot || !lab) continue;
      dot.style.left = `${dx}px`;
      dot.style.top = `${dy}px`;
      const lw = lab.offsetWidth;
      const lh = lab.offsetHeight;
      const left = n.side === 'l' ? ox - 34 - lw : ox + w + 34;
      lab.style.left = `${left}px`;
      let minTop = oy - 110;
      let maxBottom = oy + h + 110;
      const lv = fr.left + left;
      const rv = lv + lw;
      zones[n.side].forEach((z, zi) => {
        if (!z) return;
        if (lv < z.right - 6 && rv > z.left + 6) {
          if (zi === 0) minTop = Math.max(minTop, z.bottom - fr.top + 16);
          else maxBottom = Math.min(maxBottom, z.top - fr.top - 16);
        }
      });
      const it: Info = { i, side: n.side, dx, dy, lh, top: dy - lh / 2, minTop, maxBottom };
      info.push(it);
      perSide[n.side].push(it);
    }
    (['l', 'r'] as const).forEach((side) => {
      const arr = perSide[side].slice().sort((a, b) => a.top - b.top);
      if (!arr.length) return;
      const minTop = Math.max(...arr.map((a) => a.minTop));
      const maxBottom = Math.min(...arr.map((a) => a.maxBottom));
      let prev = minTop;
      arr.forEach((it) => {
        it.top = Math.max(it.top, prev);
        prev = it.top + it.lh + GAP;
      });
      if (prev - GAP > maxBottom) {
        for (let j = arr.length - 1; j >= 0; j--) {
          const limit = j === arr.length - 1 ? maxBottom : arr[j + 1].top - GAP;
          arr[j].top = Math.min(arr[j].top, limit - arr[j].lh);
        }
      }
      arr.forEach((it) => {
        labels[it.i].style.top = `${it.top}px`;
        const line = lines[it.i];
        if (line) {
          const edgeX = it.side === 'l' ? ox - 34 : ox + w + 34;
          const stubX = it.side === 'l' ? it.dx - 18 : it.dx + 18;
          const cy = it.top + it.lh / 2;
          line.setAttribute('points', `${it.dx},${it.dy} ${stubX},${it.dy} ${edgeX},${cy}`);
        }
      });
    });
  };

  layoutRef.current = () => layoutFnRef.current();

  useLayoutEffect(() => {
    layoutFnRef.current();
    const onResize = () => layoutFnRef.current();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [dish]);

  useLayoutEffect(() => {
    const img = detailImgRef.current;
    if (!img) return;
    const onLoad = () => layoutFnRef.current();
    img.addEventListener('load', onLoad);
    return () => img.removeEventListener('load', onLoad);
  }, [dish]);

  return (
    <section className="scene scene-detail" id="sceneDetail" aria-label="Dish detail scene" ref={refs.sceneRef}>
      <div className="bg-layer on">
        <img className="bg-ambient" id="detailAmb" src={asset(FIRST.full)} alt="" ref={refs.detailAmbRef} />
        <div className="bg-figwrap">
          <img className="bg-figure ghost" id="detailBg" src={asset(WORLDS[0].hero)} alt={WORLDS[0].heroAlt} ref={refs.detailBgRef} />
        </div>
      </div>
      <div className="detail-shade" />
      <div className="giant" id="giantWord" aria-hidden="true">
        {world.giant}
      </div>
      <div className="detail-stage">
        <button className="back-pill rise" style={{ '--d': '.9s' } as React.CSSProperties} type="button" id="backBtn" onClick={onBack}>
          ← Back to the world
        </button>
        <div className="d-zone d-topleft">
          <p className="scene-eyebrow rise" style={{ '--d': '.18s' } as React.CSSProperties}>
            Nº {world.no} — {world.full}
          </p>
          <h2 className="detail-head rise" style={{ '--d': '.28s' } as React.CSSProperties}>
            Every piece
            <br />
            tells a <em>story.</em>
          </h2>
          <p className="detail-desc rise" style={{ '--d': '.4s' } as React.CSSProperties}>
            {dish.desc}
          </p>
        </div>
        <div className="d-zone d-topright">
          <p className="d-art rise" style={{ '--d': '.3s' } as React.CSSProperties}>
            The art of
            <br />
            the knife
          </p>
          <p className="detail-tag rise" style={{ '--d': '.38s' } as React.CSSProperties}>
            {dish.tag} · {world.full}
          </p>
        </div>
        <div className="detail-center">
          <div className="detail-dish-frame" id="detailFrame" ref={refs.frameRef}>
            <img className="detail-halo" id="detailHalo" src={asset(FIRST.blend)} alt="" ref={refs.detailHaloRef} />
            <img id="detailImg" src={asset(FIRST.blend)} alt={FIRST.fullAlt} ref={refs.detailImgRef} />
            <div id="hotspots" aria-hidden="true" ref={refs.hotspotsRef}>
              <svg id="hsSvg" aria-hidden="true">
                {notes.map((_, i) => (
                  <polyline key={i} data-line={i} points="" />
                ))}
              </svg>
              {notes.map((n, i) => (
                <span key={`dot-${i}`}>
                  <div
                    className="hotspot"
                    style={{ '--i': i } as React.CSSProperties}
                    data-x={n.x}
                    data-y={n.y}
                  >
                    <span className="hs-dot">{i + 1}</span>
                  </div>
                  <div
                    className={`hs-label side-${n.side}`}
                    style={{ '--i': i } as React.CSSProperties}
                  >
                    <b>{n.k}</b>
                    <span>{n.p}</span>
                  </div>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="d-zone d-notes">
          <div className="rise" style={{ '--d': '.55s' } as React.CSSProperties}>
            {notes.map((n, i) => (
              <div key={i} className="note-row">
                <span className="nn">{i + 1}</span>
                <div>
                  <b>{n.k}</b>
                  <p>{n.p}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="d-zone d-specs">
          <div className="spec-rows rise" style={{ '--d': '.7s' } as React.CSSProperties}>
            {dish.specs.map(([k, v]) => (
              <div key={k} className="spec-row">
                <span className="sk">{k}</span>
                <span className="sv">{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="d-zone d-buy">
          <h3 className="detail-name rise" style={{ '--d': '.55s' } as React.CSSProperties}>
            {dish.name}
          </h3>
          <p className="detail-price rise" style={{ '--d': '.63s' } as React.CSSProperties}>
            <small>List price</small>
            <span>{fmt(dish.price)}</span>
          </p>
          <div className="detail-actions rise" style={{ '--d': '.75s' } as React.CSSProperties}>
            <button className="btn btn-solid" type="button" onClick={onAddToCart}>
              Add to order
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
