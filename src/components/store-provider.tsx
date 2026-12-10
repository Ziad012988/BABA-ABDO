"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { products, type Product } from "../data/store-data";

type CartLine = { product: Product; size: string; color?: string; quantity: number };
type StoreContextValue = {
  cart: CartLine[];
  cartCount: number;
  cartTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string, color?: string) => void;
  updateQuantity: (productId: string, size: string, quantity: number, color?: string) => void;
  removeFromCart: (productId: string, size: string, color?: string) => void;
  clearCart: () => void;
  favorites: string[];
  toggleFavorite: (productId: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showFavorites: boolean;
  setShowFavorites: (show: boolean) => void;
  activeCategory: string | null;
  setActiveCategory: (category: string | null) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);
const CART_KEY = "bababdo-cart-v1";
const FAVORITES_KEY = "bababdo-favorites-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      const savedFavorites = localStorage.getItem(FAVORITES_KEY);
      if (savedCart) {
        const storedCart = JSON.parse(savedCart) as CartLine[];
        setCart(storedCart.flatMap((line) => {
          const product = products.find((item) => item.id === line.product.id) ?? line.product;
          if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) return [];
          const color = product.colors?.some((option) => option.name === line.color)
            ? line.color
            : undefined;
          return [{ ...line, product, color }];
        }));
      }
      if (savedFavorites) setFavorites(JSON.parse(savedFavorites) as string[]);
    } catch {
      localStorage.removeItem(CART_KEY);
      localStorage.removeItem(FAVORITES_KEY);
    }
    setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [cart, favorites, hydrated]);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      cartCount: cart.reduce((sum, line) => sum + line.quantity, 0),
      cartTotal: cart.reduce(
        (sum, line) => sum + line.product.price * line.quantity,
        0,
      ),
      cartOpen,
      setCartOpen,
      addToCart: (product, size, color) =>
        setCart((current) => {
          const found = current.find(
            (line) => line.product.id === product.id && line.size === size && line.color === color,
          );
          return found
            ? current.map((line) =>
                line.product.id === product.id && line.size === size && line.color === color
                  ? { ...line, quantity: line.quantity + 1 }
                  : line,
              )
            : [...current, { product, size, color, quantity: 1 }];
        }),
      updateQuantity: (productId, size, quantity, color) =>
        setCart((current) =>
          quantity < 1
            ? current.filter(
                (line) => line.product.id !== productId || line.size !== size || line.color !== color,
              )
            : current.map((line) =>
                line.product.id === productId && line.size === size && line.color === color
                  ? { ...line, quantity }
                  : line,
              ),
        ),
      removeFromCart: (productId, size, color) =>
        setCart((current) =>
          current.filter(
            (line) => line.product.id !== productId || line.size !== size || line.color !== color,
          ),
        ),
      clearCart: () => setCart([]),
      favorites,
      toggleFavorite: (productId) =>
        setFavorites((current) =>
          current.includes(productId)
            ? current.filter((id) => id !== productId)
            : [...current, productId],
        ),
      searchQuery,
      setSearchQuery,
      showFavorites,
      setShowFavorites,
      activeCategory,
      setActiveCategory,
    }),
    [activeCategory, cart, cartOpen, favorites, searchQuery, showFavorites],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore must be used inside StoreProvider");
  return value;
}
