import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react';
import { WORLDS, dishById, worldById, type Dish } from '../data/catalog';
import { fmt } from '../lib/format';

export type View = 'world' | 'detail';
export type PanelName = 'menu' | 'craft' | 'world' | 'experience' | 'reserve' | null;

export interface CartLine {
  d: Dish;
  qty: number;
}

export interface State {
  worldIndex: number;
  direction: 1 | -1;
  view: View;
  dishId: string | null;
  cart: Record<string, number>;
  panel: PanelName;
  cartOpen: boolean;
  toast: string | null;
  reducedMotion: boolean;
}

export type Action =
  | { type: 'GOTO_WORLD'; index: number; direction: 1 | -1 }
  | { type: 'OPEN_DISH'; dishId: string }
  | { type: 'CLOSE_DISH' }
  | { type: 'SET_PANEL'; panel: PanelName }
  | { type: 'OPEN_CART' }
  | { type: 'CLOSE_CART' }
  | { type: 'ADD_TO_CART'; id: string; qty?: number }
  | { type: 'SET_QTY'; id: string; qty: number }
  | { type: 'REMOVE_FROM_CART'; id: string }
  | { type: 'TOAST'; message: string | null }
  | { type: 'SET_REDUCED_MOTION'; value: boolean };

export const initialState: State = {
  worldIndex: 0,
  direction: 1,
  view: 'world',
  dishId: null,
  cart: {},
  panel: null,
  cartOpen: false,
  toast: null,
  reducedMotion: false,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'GOTO_WORLD': {
      const n = WORLDS.length;
      const index = ((action.index % n) + n) % n;
      return { ...state, worldIndex: index, direction: action.direction };
    }
    case 'OPEN_DISH':
      return { ...state, view: 'detail', dishId: action.dishId };
    case 'CLOSE_DISH':
      // Keep dishId: the detail scene stays mounted with the last dish
      // (hidden), exactly like the BAGVERSE build, so backing out never
      // flashes a different dish while the scene fades.
      return { ...state, view: 'world' };
    case 'SET_PANEL':
      return { ...state, panel: action.panel };
    case 'OPEN_CART':
      return { ...state, cartOpen: true };
    case 'CLOSE_CART':
      return { ...state, cartOpen: false };
    case 'ADD_TO_CART':
      return {
        ...state,
        cart: { ...state.cart, [action.id]: (state.cart[action.id] || 0) + (action.qty ?? 1) },
      };
    case 'SET_QTY': {
      const cart = { ...state.cart };
      if (action.qty <= 0) delete cart[action.id];
      else cart[action.id] = action.qty;
      return { ...state, cart };
    }
    case 'REMOVE_FROM_CART': {
      const cart = { ...state.cart };
      delete cart[action.id];
      return { ...state, cart };
    }
    case 'TOAST':
      return { ...state, toast: action.message };
    case 'SET_REDUCED_MOTION':
      return { ...state, reducedMotion: action.value };
    default:
      return state;
  }
}

export function cartList(cart: Record<string, number>): CartLine[] {
  return Object.keys(cart)
    .map((id) => ({ d: dishById(id)!, qty: cart[id] }))
    .filter((i) => i.d);
}

export function cartCount(cart: Record<string, number>): number {
  return cartList(cart).reduce((s, i) => s + i.qty, 0);
}

export function cartTotal(cart: Record<string, number>): number {
  return cartList(cart).reduce((s, i) => s + i.qty * i.d.price, 0);
}

/** Build the mailto: order request exactly as the BAGVERSE build did. */
export function checkoutHref(cart: Record<string, number>): string | null {
  const list = cartList(cart);
  if (!list.length) return null;
  const lines = list.map(
    (i) => `- ${i.d.name} (${worldById(i.d.world)?.full}) x${i.qty}: ${fmt(i.d.price * i.qty)}`,
  );
  const total = cartTotal(cart);
  const body = encodeURIComponent(
    `Hello SUSHI VERSE,\n\nI would like to order:\n${lines.join('\n')}\n\nTotal: ${fmt(total)}\n\nFull name:\nPhone:\nDelivery address:`,
  );
  return `mailto:omakase@sushiverse.example?subject=${encodeURIComponent('Order request — SUSHI VERSE')}&body=${body}`;
}

interface StoreValue {
  state: State;
  dispatch: React.Dispatch<Action>;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
