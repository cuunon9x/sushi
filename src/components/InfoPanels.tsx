import { WORLDS, SOON, dishById } from '../data/catalog';
import { fmt } from '../lib/format';
import type { PanelName } from '../state/store';

const KICKER_STYLE: React.CSSProperties = {
  fontSize: '.75rem',
  letterSpacing: '.34em',
  textTransform: 'uppercase',
  color: 'var(--gold)',
  margin: '0 0 1rem',
};

export function InfoPanels({
  panel,
  onClose,
  onGotoWorld,
  onGotoDish,
  onPanel,
}: {
  panel: PanelName;
  onClose: () => void;
  onGotoWorld: (index: number) => void;
  onGotoDish: (id: string) => void;
  onPanel: (name: Exclude<PanelName, null>) => void;
}) {
  const kicker =
    panel === 'menu'
      ? 'SUSHI VERSE — Menu'
      : panel === 'craft'
        ? 'SUSHI VERSE — Craft'
        : panel === 'world'
          ? 'SUSHI VERSE — World'
          : panel === 'experience'
            ? 'SUSHI VERSE — Experience'
            : 'SUSHI VERSE — Reserve';

  return (
    <div className={`panel${panel ? ' open' : ''}`} aria-hidden={panel ? 'false' : 'true'}>
      <div className="panel-inner">
        <div className="panel-head">
          <span className="pt">{kicker}</span>
          <button className="icon-btn" type="button" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div>
          {panel === 'menu' && (
            <>
              <p className="kicker" style={KICKER_STYLE}>
                The SUSHI VERSE menu
              </p>
              <h2>
                Fifteen dishes, <em>five worlds</em>
              </h2>
              <p className="lead">
                The whole menu, with prices. Choose a dish to step into its
                detail — every piece carries its own story, its fish and its cut.
              </p>
              {WORLDS.map((w) => (
                <div key={w.id}>
                  <p className="kicker" style={{ ...KICKER_STYLE, margin: '2rem 0 0' }}>
                    Nº {w.no} · {w.full} — {w.slogan}
                  </p>
                  <div className="col-list" style={{ marginTop: '0.6rem' }}>
                    {w.dishes.map((id) => {
                      const d = dishById(id)!;
                      return (
                        <button
                          key={d.id}
                          className="col-row live"
                          type="button"
                          onClick={() => onGotoDish(d.id)}
                        >
                          <span className="nm">{d.name}</span>
                          <span className="tone">{d.tag}</span>
                          <span className="st">{fmt(d.price)} →</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <p className="lead" style={{ marginTop: '2rem' }}>
                Omakase · 18 pieces · for two — the chef&apos;s platter, served
                in the Tokyo world.
              </p>
              <p className="kicker" style={{ ...KICKER_STYLE, marginTop: '2.4rem' }}>
                More of the verse
              </p>
              <div className="col-list" style={{ marginTop: '0.6rem' }}>
                {(
                  [
                    ['craft', 'Craft'],
                    ['world', 'World'],
                    ['experience', 'Experience'],
                    ['reserve', 'Reserve'],
                  ] as const
                ).map(([name, label]) => (
                  <button
                    key={name}
                    className="col-row live"
                    type="button"
                    onClick={() => onPanel(name)}
                  >
                    <span className="nm">{label}</span>
                    <span className="st">Open →</span>
                  </button>
                ))}
              </div>
            </>
          )}
          {panel === 'craft' && (
            <>
              <p className="kicker" style={KICKER_STYLE}>
                Craftsmanship
              </p>
              <h2>
                From the sea to <em>the counter</em>
              </h2>
              <p className="lead">
                Every SUSHI VERSE world passes through the same counter, the
                same knife and the same standard: no piece is allowed to be
                careless.
              </p>
              <div className="craft-list">
                <div className="craft-row">
                  <span className="no">01</span>
                  <h3>Selecting the fish</h3>
                  <p>
                    Only the morning&apos;s best — salmon from the Faroe
                    Islands, tuna from the day&apos;s auction, uni flown in
                    from Hokkaido. Every fish is inspected by eye and by hand
                    before it is ever cut.
                  </p>
                </div>
                <div className="craft-row">
                  <span className="no">02</span>
                  <h3>The rice</h3>
                  <p>
                    Koshihikari rice, steamed and folded with red vinegar
                    while still warm. Never pressed, only shaped — two fingers,
                    one motion, body temperature.
                  </p>
                </div>
                <div className="craft-row">
                  <span className="no">03</span>
                  <h3>The knife</h3>
                  <p>
                    One yanagiba, sharpened every morning on a whetstone.
                    Each slice is a single pull against the grain, so the
                    flesh yields instead of tearing.
                  </p>
                </div>
              </div>
              <div className="stats">
                <div className="stat">
                  <div className="num">2°C</div>
                  <div className="lbl">Fish kept at, market to counter</div>
                </div>
                <div className="stat">
                  <div className="num">18</div>
                  <div className="lbl">Pieces in the omakase, for two</div>
                </div>
                <div className="stat">
                  <div className="num">90s</div>
                  <div className="lbl">Tempura in the oil, no more</div>
                </div>
              </div>
            </>
          )}
          {panel === 'world' && (
            <>
              <p className="kicker" style={KICKER_STYLE}>
                The SUSHI VERSE universe
              </p>
              <h2>
                Five worlds, <em>five colours</em>
              </h2>
              <p className="lead">
                Each world is a colour, a flavour and a mood. Choose one to
                step into its scene — the whole room, its light and its
                colour will turn with it.
              </p>
              <div className="col-list">
                {WORLDS.map((w, i) => (
                  <button
                    key={w.id}
                    className="col-row live"
                    type="button"
                    onClick={() => onGotoWorld(i)}
                  >
                    <span className="dot" style={{ background: w.dot }} />
                    <span className="nm">{w.full}</span>
                    <span className="tone">{w.tone}</span>
                    <span className="st">Enter the scene →</span>
                  </button>
                ))}
                {SOON.map((w) => (
                  <div key={w.full} className="col-row soon">
                    <span className="dot" style={{ background: w.dot }} />
                    <span className="nm">{w.full}</span>
                    <span className="tone">{w.tone}</span>
                    <span className="st">Coming soon</span>
                  </div>
                ))}
              </div>
            </>
          )}
          {panel === 'experience' && (
            <>
              <p className="kicker" style={KICKER_STYLE}>
                The dining room
              </p>
              <h2>
                Dine inside <em>the verse</em>
              </h2>
              <p className="lead">
                SUSHI VERSE is a single dark room: one counter, one belt,
                five worlds passing through it. Every seat faces the chef;
                every plate arrives the moment it is ready.
              </p>
              <div className="craft-list">
                <div className="craft-row">
                  <span className="no">01</span>
                  <h3>The counter</h3>
                  <p>
                    Eight seats at a black stone counter, one chef, no menu
                    to choose from. The omakase decides the evening — eighteen
                    pieces, for two, in the order the chef intends.
                  </p>
                </div>
                <div className="craft-row">
                  <span className="no">02</span>
                  <h3>The belt</h3>
                  <p>
                    A slow conveyor carries the day&apos;s plates past every
                    table — salmon, tempura, uni — each one labelled with its
                    world, each one gone the moment it is taken.
                  </p>
                </div>
                <div className="craft-row">
                  <span className="no">03</span>
                  <h3>The room</h3>
                  <p>
                    Dark, quiet, silk on the walls. The colour of the room
                    changes with the world on the plate — orange at dawn,
                    crimson at noon, midnight after dark.
                  </p>
                </div>
              </div>
              <p className="lead" style={{ marginTop: '2.2rem' }}>
                Open Tuesday – Sunday, 17:00 – 23:00. The counter seats eight;
                the belt seats the rest.
              </p>
            </>
          )}
          {panel === 'reserve' && (
            <>
              <p className="kicker" style={KICKER_STYLE}>
                A seat at the counter
              </p>
              <h2>
                Reserve <em>your evening</em>
              </h2>
              <p className="lead">
                The counter seats eight guests a night, in two sittings. Book
                by email and the house will confirm your world, your hour and
                your omakase.
              </p>
              <div className="boutique-grid">
                <div className="boutique">
                  <h3>The Counter</h3>
                  <p>
                    Eight seats, two sittings.
                    <br />
                    17:00 and 20:00, Tuesday – Sunday.
                    <br />
                    <br />
                    <a href="mailto:reserve@sushiverse.example">Book by email</a>
                  </p>
                </div>
                <div className="boutique">
                  <h3>The Belt</h3>
                  <p>
                    Walk in, take a plate.
                    <br />
                    17:00 – 23:00, Tuesday – Sunday.
                    <br />
                    <br />
                    <a href="mailto:reserve@sushiverse.example">Book by email</a>
                  </p>
                </div>
                <div className="boutique">
                  <h3>Private</h3>
                  <p>
                    The whole room, for one evening.
                    <br />
                    Omakase for up to twelve guests.
                    <br />
                    <a href="mailto:reserve@sushiverse.example">reserve@sushiverse.example</a>
                  </p>
                </div>
              </div>
              <p className="lead" style={{ marginTop: '2.2rem', fontSize: '.85rem' }}>
                SUSHI VERSE imagery is AI-generated — this is a concept website.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
