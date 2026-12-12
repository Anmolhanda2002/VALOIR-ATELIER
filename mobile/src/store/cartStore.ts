import { create } from 'zustand';
import { api, apiError } from '../services/api';

export type OrderStatus =
  | 'design_submitted'
  | 'design_review'
  | 'production'
  | 'quality_check'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface ShippingAddress {
  fullName: string;
  phone?: string;
  street: string;
  city: string;
  state?: string;
  country: string;
  postalCode: string;
}

export interface OrderItem {
  id: string;
  orderNumber: string;
  designId: string;
  designTitle: string;
  designImageUrl: string;
  configuration: any;
  measurements?: Record<string, number>;
  status: OrderStatus;
  statusHistory: Array<{ status: OrderStatus; timestamp: string; note: string }>;
  price: number;
  currency: string;
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  notes?: string;
  shippingAddress: ShippingAddress;
  trackingNumber?: string;
  estimatedDelivery: string;
  createdAt: string;
}

interface CartState {
  orders: OrderItem[];
  currentOrder: OrderItem | null;
  isLoading: boolean;
  error: string | null;

  fetchOrders: () => Promise<void>;
  /** Places a commission request. Throws an Error with a user-facing message on failure. */
  placeOrder: (input: { designId: string; shippingAddress: ShippingAddress; notes?: string }) => Promise<OrderItem>;
  getOrderById: (orderId: string) => Promise<OrderItem | null>;
  cancelOrder: (orderId: string) => Promise<void>;
}

export const useCartStore = create<CartState>((set, get) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,
  error: null,

  fetchOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get('/orders');
      set({ orders: Array.isArray(res.data?.orders) ? res.data.orders : [] });
    } catch (err) {
      set({ error: apiError(err) });
    } finally {
      set({ isLoading: false });
    }
  },

  placeOrder: async (input) => {
    set({ isLoading: true });
    try {
      const res = await api.post('/orders', input);
      const order: OrderItem = res.data.order;
      set((s) => ({ orders: [order, ...s.orders], currentOrder: order }));
      return order;
    } catch (err) {
      throw new Error(apiError(err, 'Could not place your order.'));
    } finally {
      set({ isLoading: false });
    }
  },

  getOrderById: async (orderId) => {
    try {
      const res = await api.get(`/orders/${orderId}`);
      set({ currentOrder: res.data.order });
      return res.data.order;
    } catch {
      return get().orders.find((o) => o.id === orderId) ?? null;
    }
  },

  cancelOrder: async (orderId) => {
    try {
      const res = await api.post(`/orders/${orderId}/cancel`);
      const order: OrderItem = res.data.order;
      set((s) => ({
        orders: s.orders.map((o) => (o.id === orderId ? order : o)),
        currentOrder: s.currentOrder?.id === orderId ? order : s.currentOrder,
      }));
    } catch (err) {
      throw new Error(apiError(err));
    }
  },
}));
