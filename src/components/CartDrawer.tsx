import { useStore, cartList, cartTotal, checkoutHref } from '../state/store';
import { worldById } from '../data/catalog';
import { fmt } from '../lib/format';
import { asset } from '../lib/assets';

export function CartDrawer() {
  const { state, dispatch } = useStore();
  const list = cartList(state.cart);
  const total = cartTotal(state.cart);

  const checkout = () => {
    const href = checkoutHref(state.cart);
    if (!href) {
      dispatch({ type: 'TOAST', message: 'Your cart is empty' });
      return;
    }
    window.location.href = href;
  };

  return (
    <>
      <div
        className={`scrim${state.cartOpen ? ' open' : ''}`}
        onClick={() => dispatch({ type: 'CLOSE_CART' })}
      />
      <aside className={`drawer${state.cartOpen ? ' open' : ''}`} aria-label="Cart" aria-hidden={state.cartOpen ? 'false' : 'true'}>
        <div className="drawer-head">
          <h3>Your order</h3>
          <button
            className="icon-btn"
            type="button"
            aria-label="Close cart"
            onClick={() => dispatch({ type: 'CLOSE_CART' })}
          >
            ✕
          </button>
        </div>
        <div className="drawer-items">
          {!list.length && (
            <p className="drawer-empty">
              Your order is empty.
              <br />
              Choose a dish from the worlds.
            </p>
          )}
          {list.map((item) => (
            <div key={item.d.id} className="ci">
              <img src={asset(item.d.img)} alt="" />
              <div>
                <div className="nm">{item.d.name}</div>
                <div className="pr">
                  {worldById(item.d.world)?.full} · {fmt(item.d.price)}
                </div>
                <div className="qty">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() =>
                      dispatch({ type: 'SET_QTY', id: item.d.id, qty: item.qty - 1 })
                    }
                  >
                    −
                  </button>
                  <output>{item.qty}</output>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      dispatch({ type: 'SET_QTY', id: item.d.id, qty: item.qty + 1 })
                    }
                  >
                    +
                  </button>
                </div>
              </div>
              <button
                className="ci-remove"
                type="button"
                onClick={() => dispatch({ type: 'REMOVE_FROM_CART', id: item.d.id })}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="drawer-foot">
          <div className="total-row">
            <span>Total</span>
            <span className="t">{fmt(total)}</span>
          </div>
          <p className="note">
            Served fresh to order. Every omakase box travels chilled, with the
            chef&apos;s card and fresh wasabi.
          </p>
          <button className="btn btn-solid" type="button" onClick={checkout}>
            Send order request
          </button>
        </div>
      </aside>
    </>
  );
}
