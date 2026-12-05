import { useStore, cartCount, type PanelName } from '../state/store';

export function Header({
  onHome,
  onPanel,
  onOpenCart,
}: {
  onHome: () => void;
  onPanel: (name: Exclude<PanelName, null>) => void;
  onOpenCart: () => void;
}) {
  const { state } = useStore();
  return (
    <header className="nav">
      <button
        className="wordmark"
        type="button"
        aria-label="Back to the world scene"
        onClick={onHome}
      >
        SUSHI VERSE
      </button>
      <nav className="nav-links" aria-label="Main navigation">
        <button type="button" onClick={() => onPanel('menu')}>
          Menu
        </button>
        <button type="button" onClick={() => onPanel('craft')}>
          Craft
        </button>
        <button type="button" onClick={() => onPanel('world')}>
          World
        </button>
        <button type="button" onClick={() => onPanel('experience')}>
          Experience
        </button>
      </nav>
      <div className="nav-right">
        <button className="menu-btn" type="button" onClick={() => onPanel('menu')}>
          Menu
        </button>
        <button className="reserve-btn" type="button" onClick={() => onPanel('reserve')}>
          Reserve
        </button>
        <button className="cart-btn" type="button" aria-label="Open cart" onClick={onOpenCart}>
          <span className="cart-label">Cart</span>{' '}
          <span className="cart-count">{cartCount(state.cart)}</span>
        </button>
      </div>
    </header>
  );
}
