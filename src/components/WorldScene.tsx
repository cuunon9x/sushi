import type { RefObject } from 'react';
import { WORLDS, type World, type Dish } from '../data/catalog';
import { asset } from '../lib/assets';
import { fmt } from '../lib/format';

export interface WorldSceneRefs {
  sceneRef: RefObject<HTMLElement | null>;
  bgARef: RefObject<HTMLDivElement | null>;
  bgBRef: RefObject<HTMLDivElement | null>;
  bgBanARef: RefObject<HTMLImageElement | null>;
  bgBanBRef: RefObject<HTMLImageElement | null>;
  worldContentRef: RefObject<HTMLDivElement | null>;
  dishZoneRef: RefObject<HTMLButtonElement | null>;
  dishCapRef: RefObject<HTMLDivElement | null>;
}

const FIRST_BANNER = asset(WORLDS[0].banner);

/**
 * World scene. The two banner <img> elements are rendered with a
 * CONSTANT src: the App changes their src imperatively when a world
 * switches (setLayer), exactly like the BAGVERSE build, so React never
 * overwrites a mid-slide src. All copy is rendered from `world`.
 */
export function WorldScene({
  world,
  featured,
  thumbs,
  onPrev,
  onNext,
  onOpenDish,
  onExplore,
  refs,
}: {
  world: World;
  featured: Dish;
  thumbs: Dish[];
  onPrev: () => void;
  onNext: () => void;
  onOpenDish: (id: string, chip: HTMLElement | null) => void;
  onExplore: () => void;
  refs: WorldSceneRefs;
}) {
  return (
    <section
      className="scene scene-col active shown"
      id="sceneCol"
      aria-label="World scene"
      ref={refs.sceneRef}
    >
      <div className="bg-layer on" id="bgA" ref={refs.bgARef}>
        <img className="bg-banner" id="bgBanA" src={FIRST_BANNER} alt={world.bannerAlt} ref={refs.bgBanARef} />
      </div>
      <div className="bg-layer" id="bgB" ref={refs.bgBRef}>
        <img className="bg-banner" id="bgBanB" src={FIRST_BANNER} alt="" ref={refs.bgBanBRef} />
      </div>
      <div className="scene-shade" />
      <div className="giant-col" aria-hidden="true">
        {world.giant}
      </div>
      <div className="col-left" id="colContent" ref={refs.worldContentRef}>
        <p className="scene-eyebrow rise" style={{ '--d': '.05s' } as React.CSSProperties}>
          Nº {world.no} — World
        </p>
        <h1 className="col-title rise" style={{ '--d': '.15s' } as React.CSSProperties}>
          {world.nameA}
          <br />
          <em>{world.nameB}</em>
        </h1>
        <p className="col-slogan rise" style={{ '--d': '.28s' } as React.CSSProperties}>
          {world.slogan}
        </p>
        <p className="col-tag rise" style={{ '--d': '.38s' } as React.CSSProperties}>
          {world.desc}
        </p>
        <div className="rise" style={{ '--d': '.5s' } as React.CSSProperties}>
          <button className="explore-btn" type="button" onClick={onExplore}>
            Explore world <span className="arr">→</span>
          </button>
        </div>
      </div>
      <button
        className="dish-zone"
        id="dishZone"
        type="button"
        aria-label="View the signature dish of this world"
        ref={refs.dishZoneRef}
        onClick={onExplore}
      />
      <div className="dish-cap rise" style={{ '--d': '.62s' } as React.CSSProperties} ref={refs.dishCapRef}>
        <span className="fn">{featured.name}</span>
        <span className="fp">{fmt(featured.price)}</span>
        <button className="fv" type="button" onClick={onExplore}>
          Tap the dish to view details
        </button>
      </div>
      <div className="col-bottom">
        <div className="col-pager" aria-label="Switch world">
          <button className="arrow-btn" type="button" aria-label="Previous world" onClick={onPrev}>
            ←
          </button>
          <span className="count">
            <span>{world.no}</span> <small>/ 05</small>
          </span>
          <button className="arrow-btn" type="button" aria-label="Next world" onClick={onNext}>
            →
          </button>
          <span className="drag-hint" aria-hidden="true">
            Drag to explore
          </span>
        </div>
        <div className="col-thumbs rise" style={{ '--d': '.6s' } as React.CSSProperties} aria-label="Dishes in this world">
          {thumbs.map((d) => (
            <button
              key={d.id}
              className="thumb"
              type="button"
              aria-label={`View details of ${d.name}`}
              onClick={(e) => onOpenDish(d.id, e.currentTarget.querySelector('img'))}
            >
              <img src={asset(d.img)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
