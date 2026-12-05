import { useCallback, useEffect, useRef, useState } from 'react';
import { animate } from 'motion';
import { WORLDS, DISHES, worldById, dishById } from './data/catalog';
import { asset, preloadImage } from './lib/assets';
import { aspectBox, aspectBoxFit, bannerDishRect, containRect, type NatSize, type Rect } from './lib/geometry';
import { useAutoplay } from './hooks/useAutoplay';
import { StoreProvider, useStore, type PanelName } from './state/store';
import { Header } from './components/Header';
import { WorldScene } from './components/WorldScene';
import { DishDetailScene } from './components/DishDetailScene';
import { CartDrawer } from './components/CartDrawer';
import { InfoPanels } from './components/InfoPanels';

const SLIDE_MS = 1150;
const FLIGHT_MS = 1400;
const LANDING_FADE_MS = 300;
const SLIDE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const FLIGHT_EASE: [number, number, number, number] = [0.19, 1, 0.22, 1];

interface BgLayer {
  wrap: HTMLDivElement | null;
  img: HTMLImageElement | null;
}

function AppInner() {
  const { state, dispatch } = useStore();

  // ---- DOM refs (the engine works on these, like the BAGVERSE build) ----
  const stageRef = useRef<HTMLElement | null>(null);
  const sceneColRef = useRef<HTMLElement | null>(null);
  const sceneDetailRef = useRef<HTMLElement | null>(null);
  const bgARef = useRef<HTMLDivElement | null>(null);
  const bgBRef = useRef<HTMLDivElement | null>(null);
  const bgBanARef = useRef<HTMLImageElement | null>(null);
  const bgBanBRef = useRef<HTMLImageElement | null>(null);
  const worldContentRef = useRef<HTMLDivElement | null>(null);
  const dishZoneRef = useRef<HTMLButtonElement | null>(null);
  const dishCapRef = useRef<HTMLDivElement | null>(null);
  const detailFrameRef = useRef<HTMLDivElement | null>(null);
  const detailImgRef = useRef<HTMLImageElement | null>(null);
  const detailAmbRef = useRef<HTMLImageElement | null>(null);
  const detailHaloRef = useRef<HTMLImageElement | null>(null);
  const detailBgRef = useRef<HTMLImageElement | null>(null);
  const hotspotsRef = useRef<HTMLDivElement | null>(null);
  const layoutRef = useRef<(() => void) | null>(null);

  // ---- Mutable mirrors (synchronous reads inside the engine) ----
  const worldIndexRef = useRef(0);
  const transitioningRef = useRef(false);
  const bgFrontRef = useRef(0);
  const detailOpenRef = useRef(false);
  const lastChipRef = useRef<HTMLElement | null>(null);
  const curNatRef = useRef<NatSize | null>(null);
  const flyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotionRef = useRef(false);
  const [autoKey, setAutoKey] = useState(0);

  const world = WORLDS[state.worldIndex];
  const detailDish = dishById(state.dishId ?? '') ?? DISHES[0];
  const detailWorld = worldById(detailDish.world) ?? WORLDS[0];
  const featured = dishById(world.dishes[0]) ?? DISHES[0];
  const thumbs = world.dishes.map((id) => dishById(id)!).filter(Boolean);

  const bgLayers = (): BgLayer[] => [
    { wrap: bgARef.current, img: bgBanARef.current },
    { wrap: bgBRef.current, img: bgBanBRef.current },
  ];

  // ---- Ken Burns (CSS breath; start/stop ported from BAGVERSE) ----
  const stopKenBurns = useCallback((layer: BgLayer) => {
    if (!layer.wrap || !layer.img) return;
    const w = layer.wrap as HTMLDivElement & { _kbToken?: number; _kbRamp?: Animation | null };
    w._kbToken = (w._kbToken || 0) + 1;
    if (w._kbRamp) {
      w._kbRamp.cancel();
      w._kbRamp = null;
    }
    if (layer.wrap.classList.contains('kb-live')) {
      const t = window.getComputedStyle(layer.img).transform;
      layer.wrap.classList.remove('kb-live', 'kb-rev');
      if (t && t !== 'none') layer.img.style.transform = t;
    } else {
      layer.wrap.classList.remove('kb-rev');
    }
  }, []);
  const stopAllKenBurns = useCallback(() => bgLayers().forEach(stopKenBurns), [stopKenBurns]);

  const startKenBurns = useCallback((layer: BgLayer, worldIdx: number) => {
    if (!layer.wrap || !layer.img) return;
    const w = layer.wrap as HTMLDivElement & { _kbToken?: number; _kbRamp?: Animation | null };
    const token = (w._kbToken = (w._kbToken || 0) + 1);
    layer.wrap.classList.remove('kb-live', 'kb-rev');
    if (reducedMotionRef.current) {
      layer.img.style.transform = '';
      return;
    }
    const frozen = layer.img.style.transform;
    layer.img.style.transform = '';
    const begin = () => {
      if (w._kbToken !== token) return;
      if (worldIdx % 2 === 1) layer.wrap!.classList.add('kb-rev');
      layer.wrap!.classList.add('kb-live');
    };
    if (frozen && frozen !== 'none' && typeof layer.img.animate === 'function') {
      const ramp = layer.img.animate(
        [{ transform: frozen }, { transform: 'scale(1.03)' }],
        { duration: 500, easing: 'ease-out', fill: 'forwards' },
      );
      w._kbRamp = ramp;
      let ramped = false;
      const after = () => {
        if (ramped) return;
        ramped = true;
        if (w._kbRamp === ramp) w._kbRamp = null;
        ramp.cancel();
        begin();
      };
      ramp.onfinish = after;
      ramp.oncancel = after;
      setTimeout(after, 650);
    } else {
      begin();
    }
  }, []);

  const setLayer = useCallback((layer: BgLayer, w: (typeof WORLDS)[number]) => {
    if (!layer.img) return;
    layer.img.src = asset(w.banner);
    layer.img.alt = w.bannerAlt;
  }, []);

  const restartRise = useCallback(() => {
    const c = worldContentRef.current;
    if (!c) return;
    c.classList.remove('swap-in');
    void c.offsetWidth;
    c.classList.add('swap-in');
  }, []);

  // ---- Banner dish geometry / caption (mobile now tracks the painted dish too) ----
  const positionDishUI = useCallback(() => {
    const zone = dishZoneRef.current;
    const cap = dishCapRef.current;
    if (!zone || !cap) return;
    const w = WORLDS[worldIndexRef.current];
    const layer = bgLayers()[bgFrontRef.current];
    const layerRect = layer.wrap?.getBoundingClientRect();
    const r =
      layerRect && layer.img
        ? bannerDishRect(
            w,
            { left: layerRect.left, top: layerRect.top, width: layerRect.width, height: layerRect.height },
            layer.img,
          )
        : { left: 0, top: 0, width: 0, height: 0 };
    if (window.innerWidth <= 900) {
      // Mobile (audit fix, ported from BAGVERSE): position the tap zone
      // over the painted dish instead of the generic CSS box, so it
      // tracks the dish in each banner.
      if (r.width) {
        const pad = 10;
        zone.style.left = `${r.left - pad}px`;
        zone.style.top = `${r.top - pad}px`;
        zone.style.width = `${r.width + pad * 2}px`;
        zone.style.height = `${r.height + pad * 2}px`;
        zone.style.right = 'auto';
        zone.style.bottom = 'auto';
      } else {
        (['left', 'top', 'width', 'height', 'right', 'bottom'] as const).forEach((k) => {
          zone.style[k] = '';
        });
      }
      (['left', 'top', 'width', 'right', 'textAlign'] as const).forEach((k) => {
        cap.style[k] = '';
      });
      return;
    }
    if (!r.width) return;
    const pad = 14;
    zone.style.left = `${r.left - pad}px`;
    zone.style.top = `${r.top - pad}px`;
    zone.style.width = `${r.width + pad * 2}px`;
    zone.style.height = `${r.height + pad * 2}px`;
    zone.style.right = 'auto';
    zone.style.bottom = 'auto';
    const capW = Math.max(230, Math.min(330, r.width * 1.12));
    const capH = cap.offsetHeight || 104;
    const bar = document.querySelector('.col-bottom');
    const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
    let top = r.top + r.height + 12;
    let left: number;
    if (top + capH <= barTop - 8) {
      cap.style.textAlign = 'center';
      left = r.left + r.width / 2 - capW / 2;
    } else {
      cap.style.textAlign = 'right';
      left = r.left - capW - 26;
      top = r.top + r.height - capH - 2;
    }
    left = Math.max(10, Math.min(left, window.innerWidth - capW - 10));
    cap.style.width = `${capW}px`;
    cap.style.left = `${left}px`;
    cap.style.top = `${top}px`;
    cap.style.right = 'auto';
  }, []);

  const layoutHotspots = useCallback(() => layoutRef.current?.(), []);

  // ---- Scene show/hide (classList, like BAGVERSE) ----
  const showScene = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const e = el as HTMLElement & { _hideTimer?: ReturnType<typeof setTimeout> | null };
    if (e._hideTimer) {
      clearTimeout(e._hideTimer);
      e._hideTimer = null;
    }
    el.classList.add('active');
    void el.offsetWidth;
    requestAnimationFrame(() => el.classList.add('shown'));
  }, []);
  const hideScene = useCallback((el: HTMLElement | null, instant = false) => {
    if (!el) return;
    const e = el as HTMLElement & { _hideTimer?: ReturnType<typeof setTimeout> | null };
    el.classList.remove('shown');
    if (e._hideTimer) clearTimeout(e._hideTimer);
    if (instant) {
      el.classList.remove('active');
      return;
    }
    e._hideTimer = setTimeout(() => el.classList.remove('active'), 1270);
  }, []);
  const hardHide = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const e = el as HTMLElement & { _hideTimer?: ReturnType<typeof setTimeout> | null };
    if (e._hideTimer) {
      clearTimeout(e._hideTimer);
      e._hideTimer = null;
    }
    el.classList.remove('shown');
    el.classList.remove('active');
  }, []);

  // ---- World switch: gentle slide (Motion) ----
  const switchWorld = useCallback(
    (idx: number, instant = false) => {
      const n = WORLDS.length;
      let target = idx;
      if (target < 0) target = n - 1;
      if (target >= n) target = 0;
      if (transitioningRef.current) return;
      const cur = worldIndexRef.current;
      if (target === cur) {
        if (!instant) startKenBurns(bgLayers()[bgFrontRef.current], cur);
        return;
      }
      const fwd = target !== (cur - 1 + n) % n;
      const nextWorld = WORLDS[target];
      worldIndexRef.current = target;
      document.body.setAttribute('data-world', nextWorld.id);
      dispatch({ type: 'GOTO_WORLD', index: target, direction: fwd ? 1 : -1 });

      if (instant || reducedMotionRef.current) {
        const front = bgLayers()[bgFrontRef.current];
        stopAllKenBurns();
        setLayer(front, nextWorld);
        bgLayers()[1 - bgFrontRef.current].wrap?.classList.remove('on');
        front.wrap?.classList.add('on');
        positionDishUI();
        restartRise();
        startKenBurns(front, target);
        return;
      }

      transitioningRef.current = true;
      const stage = stageRef.current;
      stage?.classList.add('sliding');
      stopAllKenBurns();
      const dir = fwd ? 1 : -1;
      const outgoing = bgLayers()[bgFrontRef.current];
      const incoming = bgLayers()[1 - bgFrontRef.current];
      setLayer(incoming, nextWorld);
      if (incoming.img) incoming.img.style.transform = '';
      if (incoming.wrap) {
        incoming.wrap.style.transition = 'none';
        incoming.wrap.style.opacity = '1';
        incoming.wrap.style.zIndex = '1';
      }
      if (outgoing.wrap) {
        outgoing.wrap.style.transition = 'none';
        outgoing.wrap.style.opacity = '1';
        outgoing.wrap.style.zIndex = '0';
      }
      incoming.wrap?.classList.add('on', 'sliding-in');
      restartRise();

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (incoming.wrap) {
          incoming.wrap.style.transition = '';
          incoming.wrap.style.opacity = '';
          incoming.wrap.style.zIndex = '';
          incoming.wrap.style.transform = '';
        }
        if (outgoing.wrap) {
          outgoing.wrap.style.transition = 'none';
          outgoing.wrap.classList.remove('on');
          outgoing.wrap.style.opacity = '0';
          outgoing.wrap.style.zIndex = '';
          outgoing.wrap.style.transform = '';
          void outgoing.wrap.offsetWidth;
          outgoing.wrap.style.transition = '';
        }
        incoming.wrap?.classList.remove('sliding-in');
        bgFrontRef.current = 1 - bgFrontRef.current;
        stage?.classList.remove('sliding');
        transitioningRef.current = false;
        positionDishUI();
        startKenBurns(incoming, worldIndexRef.current);
      };

      if (incoming.wrap && outgoing.wrap) {
        const inAnim = animate(
          incoming.wrap,
          { x: [`${dir * 100}%`, '0%'] },
          { duration: SLIDE_MS / 1000, ease: SLIDE_EASE },
        );
        const outAnim = animate(
          outgoing.wrap,
          { x: ['0%', `${-dir * 14}%`], filter: ['brightness(1)', 'brightness(0.82)'] },
          { duration: SLIDE_MS / 1000, ease: SLIDE_EASE },
        );
        inAnim.finished.then(done, done);
        outAnim.finished.then(
          () => {},
          () => {},
        );
        setTimeout(done, SLIDE_MS + 350);
      } else {
        done();
      }
    },
    [dispatch, positionDishUI, restartRise, setLayer, startKenBurns, stopAllKenBurns],
  );

  // ---- FLIP flight (Motion animate) ----
  const killClones = useCallback(() => {
    document.querySelectorAll('.fly-clone').forEach((n) => n.remove());
  }, []);

  const flyClone = useCallback(
    (
      fromRect: Rect,
      toRect: Rect,
      imgEl: HTMLImageElement,
      opts: { fadeIn?: boolean; fadeOut?: boolean; fromRadius?: string; toRadius?: string },
      done: (clone: HTMLImageElement) => void,
    ) => {
      killClones();
      const clone = imgEl;
      clone.className = 'fly-clone';
      clone.alt = '';
      clone.style.left = `${fromRect.left}px`;
      clone.style.top = `${fromRect.top}px`;
      clone.style.width = `${fromRect.width}px`;
      clone.style.height = `${fromRect.height}px`;
      clone.style.transformOrigin = 'top left';
      clone.style.borderRadius = opts.fromRadius ?? '0%';
      document.body.appendChild(clone);
      const dx = toRect.left - fromRect.left;
      const dy = toRect.top - fromRect.top;
      const s = toRect.width / Math.max(1, fromRect.width);
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        if (flyTimerRef.current) clearTimeout(flyTimerRef.current);
        done(clone);
      };
      const anim = animate(
        clone,
        { x: dx, y: dy, scale: s },
        { duration: FLIGHT_MS / 1000, ease: FLIGHT_EASE },
      );
      // The detail photo is square and the thumbnail is round: ease the
      // clone's corners between the two shapes as it flies, instead of
      // crossfading a square clone into a round thumb at the end.
      // (Radius % is relative to the clone's layout box, so it composes
      // with the scale transform and lands on the thumb's 1rem.)
      const fromR = opts.fromRadius ?? '0%';
      const toR = opts.toRadius ?? '0%';
      if (fromR !== toR) {
        animate(clone, { borderRadius: [fromR, toR] }, { duration: FLIGHT_MS / 1000, ease: FLIGHT_EASE });
      }
      if (opts.fadeIn) {
        animate(clone, { opacity: [0, 1] }, { duration: 0.32, ease: 'easeOut' });
      }
      if (opts.fadeOut) {
        animate(
          clone,
          { opacity: [1, 1, 0] },
          { duration: FLIGHT_MS / 1000, ease: 'easeIn', times: [0, 0.64, 1] },
        );
      }
      anim.finished.then(finish, finish);
      if (flyTimerRef.current) clearTimeout(flyTimerRef.current);
      flyTimerRef.current = setTimeout(finish, 1700);
      return clone;
    },
    [killClones],
  );

  const fillDetailImgs = useCallback((d: (typeof DISHES)[number]) => {
    const w = worldById(d.world) ?? WORLDS[0];
    if (detailAmbRef.current) detailAmbRef.current.src = asset(d.full);
    if (detailHaloRef.current) detailHaloRef.current.src = asset(d.blend || d.full);
    if (detailBgRef.current) {
      detailBgRef.current.src = asset(w.hero);
      detailBgRef.current.alt = w.heroAlt;
    }
    if (detailImgRef.current) {
      detailImgRef.current.src = asset(d.blend || d.full);
      detailImgRef.current.alt = d.fullAlt;
    }
  }, []);

  const openDish = useCallback(
    (did: string, chipImg: HTMLElement | null) => {
      const d = dishById(did);
      if (!d || transitioningRef.current) return;
      detailOpenRef.current = true;
      lastChipRef.current = chipImg;
      dispatch({ type: 'OPEN_DISH', dishId: did });
      document.body.setAttribute('data-world', d.world);
      stopAllKenBurns();

      if (reducedMotionRef.current || !chipImg) {
        curNatRef.current = null;
        fillDetailImgs(d);
        if (detailImgRef.current) detailImgRef.current.style.opacity = '1';
        hideScene(sceneColRef.current);
        showScene(sceneDetailRef.current);
        if (sceneDetailRef.current) sceneDetailRef.current.scrollTop = 0;
        requestAnimationFrame(() => layoutHotspots());
        return;
      }

      transitioningRef.current = true;
      const w = worldById(d.world) ?? WORLDS[0];
      // Fly on the dish photo alone: in this catalog blend === full, so
      // preloading "full" again only re-decodes the same file, and the
      // hero is a decorative backdrop that can arrive behind the flight.
      // Waiting for all three used to freeze the screen for up to 1.2s
      // after the tap on a phone — the "khựng" when opening a dish.
      // fillDetailImgs still sets all three srcs below; the browser
      // finishes them from cache while the flight is running.
      preloadImage(asset(d.blend || d.full)).then((blendImg) => {
        const nat: NatSize | null = blendImg.naturalWidth
          ? { w: blendImg.naturalWidth, h: blendImg.naturalHeight }
          : null;
        curNatRef.current = nat;
        fillDetailImgs(d);
        sceneDetailRef.current?.classList.add('flight');
        if (detailFrameRef.current) detailFrameRef.current.style.transform = '';
        const detail = sceneDetailRef.current;
        if (detail) {
          detail.style.opacity = '0';
          detail.classList.add('active');
          detail.scrollTop = 0;
        }
        const frame = detailFrameRef.current;
        if (!frame || !detail) {
          transitioningRef.current = false;
          return;
        }
        const targetRect = aspectBox(containRect(frame.getBoundingClientRect() as Rect, blendImg), blendImg);
        const rawStart =
          chipImg === dishZoneRef.current
            ? (() => {
                const layer = bgLayers()[bgFrontRef.current];
                const lr = layer.wrap?.getBoundingClientRect();
                return lr && layer.img
                  ? bannerDishRect(w, { left: lr.left, top: lr.top, width: lr.width, height: lr.height }, layer.img)
                  : { left: 0, top: 0, width: 0, height: 0 };
              })()
            : (chipImg.getBoundingClientRect() as Rect);
        const startRect = aspectBox(rawStart, blendImg);
        const target = aspectBox(targetRect, blendImg);
        if (detailImgRef.current) detailImgRef.current.style.opacity = '0';
        detail.style.opacity = '';
        showScene(detail);
        // Hide the world scene INSTANTLY (not the 1.25s crossfade): while
        // both scenes fade, the world text and the detail text sit on top
        // of each other for a full second and read as a glitch. The
        // flying photo is the continuity now, so the outgoing text can
        // go at once and the detail text fades in clean behind it.
        hideScene(sceneColRef.current, true);
        flyClone(startRect, target, blendImg, { fadeIn: true, fromRadius: chipImg === dishZoneRef.current ? '0%' : '35%', toRadius: '0%' }, (clone) => {
          if (detailImgRef.current) detailImgRef.current.style.opacity = '1';
          layoutHotspots();
          let handed = false;
          const handoff = () => {
            if (handed) return;
            handed = true;
            clone.remove();
            sceneDetailRef.current?.classList.remove('flight');
            transitioningRef.current = false;
          };
          const fade = animate(
            clone,
            { opacity: [1, 0] },
            { duration: LANDING_FADE_MS / 1000, ease: 'easeOut' },
          );
          fade.finished.then(handoff, handoff);
          setTimeout(() => {
            if (clone.parentNode) handoff();
          }, LANDING_FADE_MS + 180);
        });
        // Lay out the hotspots once the flight is underway, not in the
        // flight-start frame: the synchronous getBoundingClientRect /
        // offsetWidth reads used to cost a dropped frame right as the
        // dish started moving. Hotspots fade in at 0.55s+, so laying
        // them out at ~350ms is still well before they appear (and the
        // done callback above lays them out again as a safety net).
        setTimeout(() => layoutHotspots(), 350);
      });
    },
    [dispatch, fillDetailImgs, flyClone, hideScene, layoutHotspots, showScene, stopAllKenBurns],
  );

  const backToWorld = useCallback(() => {
    if (!detailOpenRef.current || transitioningRef.current) return;
    const d = dishById(state.dishId ?? '') ?? DISHES[0];
    const targetWorld = WORLDS.indexOf(worldById(d.world) ?? WORLDS[0]);

    if (reducedMotionRef.current || !lastChipRef.current) {
      detailOpenRef.current = false;
      dispatch({ type: 'CLOSE_DISH' });
      hideScene(sceneDetailRef.current);
      showScene(sceneColRef.current);
      if (targetWorld !== worldIndexRef.current) switchWorld(targetWorld, true);
      startKenBurns(bgLayers()[bgFrontRef.current], worldIndexRef.current);
      return;
    }

    transitioningRef.current = true;
    preloadImage(asset(d.blend || d.full)).then((blendImg) => {
      detailOpenRef.current = false;
      dispatch({ type: 'CLOSE_DISH' });
      if (targetWorld !== worldIndexRef.current) {
        transitioningRef.current = false;
        switchWorld(targetWorld, true);
        transitioningRef.current = true;
      }
      stopAllKenBurns();
      const frame = detailFrameRef.current;
      if (!frame) {
        transitioningRef.current = false;
        return;
      }
      const frozen = window.getComputedStyle(frame).transform;
      if (frozen && frozen !== 'none') frame.style.transform = frozen;
      sceneDetailRef.current?.classList.add('flight');
      showScene(sceneColRef.current);
      // Lay out the caption / tap zone once the flight is underway, not
      // in the flight-start frame: the synchronous getBoundingClientRect
      // reads used to cost a dropped frame right as the photo started
      // moving back. The world scene fades in over 1.25s, so 350ms
      // is invisible.
      setTimeout(() => positionDishUI(), 350);
      // The detail scene scrolls (hotspot notes below the photo). If the
      // user pressed BACK while scrolled down, the photo frame sits above
      // the viewport and its rect would start the flight off-screen — a
      // visible jump. Reset the scroll first so the rect is the photo's
      // on-screen position. This runs in the same synchronous block as
      // the instant hide below, so no paint shows the scrolled content.
      if (sceneDetailRef.current) sceneDetailRef.current.scrollTop = 0;
      const startRect = aspectBox(containRect(frame.getBoundingClientRect() as Rect, blendImg), blendImg);
      let rawEnd =
        lastChipRef.current === dishZoneRef.current
          ? (() => {
              const layer = bgLayers()[bgFrontRef.current];
              const lr = layer.wrap?.getBoundingClientRect();
              const w = WORLDS[worldIndexRef.current];
              return lr && layer.img
                ? bannerDishRect(w, { left: lr.left, top: lr.top, width: lr.width, height: lr.height }, layer.img)
                : { left: 0, top: 0, width: 0, height: 0 };
            })()
          : (lastChipRef.current!.getBoundingClientRect() as Rect);
      if (!rawEnd.width) {
        const layer = bgLayers()[bgFrontRef.current];
        const lr = layer.wrap?.getBoundingClientRect();
        const w = WORLDS[worldIndexRef.current];
        rawEnd =
          lr && layer.img
            ? bannerDishRect(w, { left: lr.left, top: lr.top, width: lr.width, height: lr.height }, layer.img)
            : rawEnd;
      }
      // Banner endpoint: fit the portrait photo INSIDE the dish instead of
      // expanding to cover it — expanding grows the clone past the plate
      // (SALMON becomes 390x520, bigger than the detail frame), so the
      // return reads as the photo growing instead of coming home. The
      // thumbnail endpoint is already small, so it keeps the expand
      // landing — and the user reports that one feels right as it is.
      const endRect =
        lastChipRef.current === dishZoneRef.current
          ? aspectBoxFit(rawEnd, blendImg)
          : aspectBox(rawEnd, blendImg);
      if (detailImgRef.current) detailImgRef.current.style.opacity = '0';
      // Same as the open flight: hide the detail scene instantly so its
      // text never sits on top of the world text while both fade.
      hideScene(sceneDetailRef.current, true);
      // The return always lands rounded (35%), like the thumbnail: the
      // banner endpoint used to land square (0%), and on a phone the
      // portrait photo read as a hard square block over the dish. The
      // clone's feathered mask (soft edges) is already on .fly-clone, so
      // rounding the corners is what makes it melt into the dish the way
      // the small thumbnail return does.
      flyClone(startRect, endRect, blendImg, { fadeOut: true, fromRadius: '0%', toRadius: '35%' }, (clone) => {
        clone.remove();
        if (detailImgRef.current) detailImgRef.current.style.opacity = '1';
        if (detailFrameRef.current) detailFrameRef.current.style.transform = '';
        sceneDetailRef.current?.classList.remove('flight');
        transitioningRef.current = false;
        startKenBurns(bgLayers()[bgFrontRef.current], worldIndexRef.current);
      });
    });
  }, [dispatch, flyClone, hideScene, positionDishUI, showScene, startKenBurns, state.dishId, stopAllKenBurns, switchWorld]);

  // ---- Handlers passed to components (stable via refs) ----
  const handlersRef = useRef({ switchWorld, openDish, backToWorld });
  handlersRef.current = { switchWorld, openDish, backToWorld };

  const openPanel = useCallback((name: PanelName) => dispatch({ type: 'SET_PANEL', panel: name }), [dispatch]);
  const closePanel = useCallback(() => dispatch({ type: 'SET_PANEL', panel: null }), [dispatch]);

  const gotoWorldFromPanel = useCallback(
    (idx: number) => {
      closePanel();
      if (detailOpenRef.current) {
        hardHide(sceneDetailRef.current);
        showScene(sceneColRef.current);
        detailOpenRef.current = false;
        dispatch({ type: 'CLOSE_DISH' });
      }
      handlersRef.current.switchWorld(idx);
    },
    [closePanel, dispatch, hardHide, showScene],
  );

  const gotoDishFromPanel = useCallback(
    (id: string) => {
      closePanel();
      const d = dishById(id);
      if (!d) return;
      const targetWorld = WORLDS.indexOf(worldById(d.world) ?? WORLDS[0]);
      if (detailOpenRef.current) {
        hardHide(sceneDetailRef.current);
        showScene(sceneColRef.current);
        detailOpenRef.current = false;
        dispatch({ type: 'CLOSE_DISH' });
      }
      if (targetWorld !== worldIndexRef.current) {
        handlersRef.current.switchWorld(targetWorld, true);
      }
      handlersRef.current.openDish(id, null);
    },
    [closePanel, dispatch, hardHide, showScene],
  );

  const goHome = useCallback(() => {
    closePanel();
    if (detailOpenRef.current) handlersRef.current.backToWorld();
  }, [closePanel]);

  const addToCartAndOpen = useCallback(() => {
    const id = detailDish.id;
    dispatch({ type: 'ADD_TO_CART', id, qty: 1 });
    dispatch({ type: 'TOAST', message: `${detailDish.name} added to your order` });
    dispatch({ type: 'OPEN_CART' });
  }, [detailDish, dispatch]);

  // ---- Autoplay (5s) ----
  useEffect(() => {
    const onVis = () => {
      if (!document.hidden) setAutoKey((k) => k + 1);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  const autoplayEnabled = state.view === 'world' && !state.panel && !state.cartOpen && !state.reducedMotion;
  useAutoplay({
    enabled: autoplayEnabled,
    resetKey: `${state.worldIndex}:${autoKey}:${state.panel}:${state.cartOpen}`,
    onTick: () => {
      if (transitioningRef.current || detailOpenRef.current || document.hidden) {
        setAutoKey((k) => k + 1);
        return;
      }
      handlersRef.current.switchWorld(worldIndexRef.current + 1);
    },
  });

  // ---- Toast auto-dismiss ----
  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(() => dispatch({ type: 'TOAST', message: null }), 2600);
    return () => clearTimeout(t);
  }, [state.toast, dispatch]);

  // ---- document.title + body[data-world] ----
  useEffect(() => {
    document.title = `SUSHI VERSE — ${world.full}`;
    document.body.setAttribute('data-world', state.view === 'detail' ? detailDish.world : world.id);
  }, [world, state.view, detailDish.world]);

  // ---- Keyboard ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (state.panel) closePanel();
        else if (state.cartOpen) dispatch({ type: 'CLOSE_CART' });
        else if (detailOpenRef.current) handlersRef.current.backToWorld();
      }
      if (!detailOpenRef.current && !state.panel && !state.cartOpen) {
        if (e.key === 'ArrowRight') handlersRef.current.switchWorld(worldIndexRef.current + 1);
        if (e.key === 'ArrowLeft') handlersRef.current.switchWorld(worldIndexRef.current - 1);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [state.panel, state.cartOpen, closePanel, dispatch]);

  // ---- Drag / swipe on the world scene ----
  useEffect(() => {
    const el = sceneColRef.current;
    if (!el) return;
    let dragX: number | null = null;
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button, a')) {
        dragX = null;
        return;
      }
      dragX = e.clientX;
    };
    const onUp = (e: PointerEvent) => {
      if (dragX === null) return;
      const dx = e.clientX - dragX;
      dragX = null;
      if (Math.abs(dx) > 70) handlersRef.current.switchWorld(worldIndexRef.current + (dx < 0 ? 1 : -1));
    };
    const onCancel = () => {
      dragX = null;
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onCancel);
    };
  }, []);

  // ---- Resize: re-layout hotspots + dish zone ----
  useEffect(() => {
    const onResize = () => {
      layoutHotspots();
      positionDishUI();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [layoutHotspots, positionDishUI]);

  // ---- Init: reduced motion, preloads, Ken Burns, dish zone ----
  useEffect(() => {
    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    const reduced = mq ? mq.matches : false;
    reducedMotionRef.current = reduced;
    dispatch({ type: 'SET_REDUCED_MOTION', value: reduced });
    WORLDS.forEach((w) => {
      const i = new Image();
      i.src = asset(w.banner);
      const j = new Image();
      j.src = asset(w.hero);
    });
    DISHES.forEach((d) => {
      if (d.blend) {
        const b = new Image();
        b.src = asset(d.blend);
      }
    });
    setTimeout(() => {
      DISHES.forEach((d) => {
        const i = new Image();
        i.src = asset(d.full);
      });
    }, 1200);
    requestAnimationFrame(() => {
      positionDishUI();
      startKenBurns(bgLayers()[bgFrontRef.current], 0);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const worldSceneRefs = {
    sceneRef: sceneColRef,
    bgARef,
    bgBRef,
    bgBanARef,
    bgBanBRef,
    worldContentRef,
    dishZoneRef,
    dishCapRef,
  };
  const detailRefs = {
    sceneRef: sceneDetailRef,
    frameRef: detailFrameRef,
    detailImgRef,
    detailAmbRef,
    detailHaloRef,
    detailBgRef,
    hotspotsRef,
  };

  return (
    <>
      <Header onHome={goHome} onPanel={(name) => openPanel(name)} onOpenCart={() => dispatch({ type: 'OPEN_CART' })} />
      <main className="stage" id="stage" ref={stageRef}>
        <WorldScene
          world={world}
          featured={featured}
          thumbs={thumbs}
          onPrev={() => handlersRef.current.switchWorld(worldIndexRef.current - 1)}
          onNext={() => handlersRef.current.switchWorld(worldIndexRef.current + 1)}
          onOpenDish={(id, chip) => handlersRef.current.openDish(id, chip)}
          onExplore={() => handlersRef.current.openDish(featured.id, dishZoneRef.current)}
          refs={worldSceneRefs}
        />
        <DishDetailScene
          dish={detailDish}
          world={detailWorld}
          onBack={() => handlersRef.current.backToWorld()}
          onAddToCart={addToCartAndOpen}
          refs={detailRefs}
          curNatRef={curNatRef}
          layoutRef={layoutRef}
        />
      </main>
      <InfoPanels panel={state.panel} onClose={closePanel} onGotoWorld={gotoWorldFromPanel} onGotoDish={gotoDishFromPanel} onPanel={(name) => openPanel(name)} />
      <CartDrawer />
      <div className={`toast${state.toast ? ' show' : ''}`} role="status" aria-live="polite">
        {state.toast ?? ''}
      </div>
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppInner />
    </StoreProvider>
  );
}
