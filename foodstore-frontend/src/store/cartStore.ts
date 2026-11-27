import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  producto_id: number;
  nombre: string;
  precio_unitario: number;
  imagen_url: string;
  stock_disponible: number;
  cantidad: number;
}

interface ProductoParaCarrito {
  id: number;
  nombre: string;
  precio_base: number;
  imagen_url: string;
  stock: number;
}

interface CartState {
  items: CartItem[];
  agregar: (producto: ProductoParaCarrito, cantidad?: number) => void;
  quitar: (producto_id: number) => void;
  cambiarCantidad: (producto_id: number, cantidad: number) => void;
  vaciar: () => void;
  total: () => number;
  cantidadTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      agregar: (producto, cantidad = 1) => {
        if (producto.stock <= 0 || cantidad <= 0) return;

        set((state) => {
          const existente = state.items.find(
            (item) => item.producto_id === producto.id,
          );

          if (existente) {
            const nuevaCantidad = Math.min(
              existente.cantidad + cantidad,
              producto.stock,
            );
            return {
              items: state.items.map((item) =>
                item.producto_id === producto.id
                  ? {
                      ...item,
                      precio_unitario: producto.precio_base,
                      imagen_url: producto.imagen_url,
                      stock_disponible: producto.stock,
                      cantidad: nuevaCantidad,
                    }
                  : item,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                producto_id: producto.id,
                nombre: producto.nombre,
                precio_unitario: producto.precio_base,
                imagen_url: producto.imagen_url,
                stock_disponible: producto.stock,
                cantidad: Math.min(cantidad, producto.stock),
              },
            ],
          };
        });
      },

      quitar: (producto_id) =>
        set((state) => ({
          items: state.items.filter((item) => item.producto_id !== producto_id),
        })),

      cambiarCantidad: (producto_id, cantidad) => {
        if (cantidad <= 0) {
          get().quitar(producto_id);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.producto_id === producto_id
              ? {
                  ...item,
                  cantidad: Math.min(cantidad, item.stock_disponible),
                }
              : item,
          ),
        }));
      },

      vaciar: () => set({ items: [] }),

      total: () =>
        get().items.reduce(
          (acc, item) => acc + item.precio_unitario * item.cantidad,
          0,
        ),

      cantidadTotal: () =>
        get().items.reduce((acc, item) => acc + item.cantidad, 0),
    }),
    {
      name: "cart-storage",
    },
  ),
);
