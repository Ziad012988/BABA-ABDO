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
import type { Category } from "../data/store-data";
import { createClient as createSupabaseBrowserClient } from "../lib/supabase/client";
import { trackMetaEvent } from "../lib/meta-pixel";

type CartLine = { product: Product; size: string; color?: string; quantity: number };
type StoreContextValue = {
  catalogProducts: Product[] | null;
  catalogCategories: Category[] | null;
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
  const [catalog, setCatalog] = useState<{ products: Product[]; categories: Category[] } | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    let busy = false;
    let supabase: ReturnType<typeof createSupabaseBrowserClient> | null = null;
    const refreshCatalog = async () => {
      if (busy) return;
      busy = true;
      try {
        const response = await fetch("/api/catalog", { cache: "no-store" });
        if (!response.ok) return;
        const nextCatalog = await response.json() as { products: Product[]; categories: Category[] };
        if (mounted && Array.isArray(nextCatalog.products) && Array.isArray(nextCatalog.categories)) {
          setCatalog((current) =>
            current && JSON.stringify(current) === JSON.stringify(nextCatalog)
              ? current
              : nextCatalog,
          );
        }
      } catch {
        // Keep the last server-rendered catalog if the network is temporarily unavailable.
      } finally {
        busy = false;
      }
    };
    void refreshCatalog();
    const interval = window.setInterval(refreshCatalog, 5000);
    const onFocus = () => void refreshCatalog();
    window.addEventListener("focus", onFocus);
    try {
      supabase = createSupabaseBrowserClient();
      supabase
        .channel("storefront-catalog-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "products" }, refreshCatalog)
        .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, refreshCatalog)
        .subscribe((status) => {
          if (status === "SUBSCRIBED") void refreshCatalog();
        });
    } catch {
      // The periodic no-cache fetch remains available when Realtime is not configured.
    }
    return () => {
      mounted = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      if (supabase) void supabase.removeAllChannels();
    };
  }, []);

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
          const selectedColor = product.colors?.find((option) =>
            option.hex.toLowerCase() === line.color?.toLowerCase() || option.name === line.color,
          );
          const color = selectedColor?.hex;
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

  useEffect(() => {
    if (!hydrated || !catalog) return;
    const available = new Map(catalog.products.map((product) => [product.id, product]));
    setCart((current) => {
      let changed = false;
      const next = current.flatMap((line) => {
        const product = available.get(line.product.id);
        if (!product) {
          changed = true;
          return [];
        }
        if (JSON.stringify(line.product) === JSON.stringify(product)) return [line];
        changed = true;
        return [{ ...line, product }];
      });
      return changed ? next : current;
    });
  }, [catalog, hydrated]);

  const value = useMemo<StoreContextValue>(
    () => ({
      catalogProducts: catalog?.products ?? null,
      catalogCategories: catalog?.categories ?? null,
      cart,
      cartCount: cart.reduce((sum, line) => sum + line.quantity, 0),
      cartTotal: cart.reduce(
        (sum, line) => sum + line.product.price * line.quantity,
        0,
      ),
      cartOpen,
      setCartOpen,
      addToCart: (product, size, color) => {
        const productQuantity = cart
          .filter((line) => line.product.id === product.id)
          .reduce((sum, line) => sum + line.quantity, 0);
        if (product.stock != null && productQuantity >= product.stock) return;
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
        });
        trackMetaEvent("AddToCart", {
          content_ids: [product.id],
          content_name: product.name,
          content_type: "product",
          currency: "EGP",
          value: product.price,
        });
      },
      updateQuantity: (productId, size, quantity, color) =>
        setCart((current) => {
          if (quantity < 1) return current.filter(
            (line) => line.product.id !== productId || line.size !== size || line.color !== color,
          );
          const target = current.find((line) => line.product.id === productId && line.size === size && line.color === color);
          if (!target) return current;
          const otherQuantity = current
            .filter((line) => line.product.id === productId && (line.size !== size || line.color !== color))
            .reduce((sum, line) => sum + line.quantity, 0);
          const maxLineQuantity = target.product.stock == null ? 99 : Math.max(0, target.product.stock - otherQuantity);
          const nextQuantity = Math.min(quantity, maxLineQuantity);
          if (nextQuantity < 1) return current.filter(
            (line) => line.product.id !== productId || line.size !== size || line.color !== color,
          );
          return current.map((line) => line.product.id === productId && line.size === size && line.color === color ? { ...line, quantity: nextQuantity } : line);
        }),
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
    [activeCategory, cart, cartOpen, favorites, searchQuery, showFavorites, catalog],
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
