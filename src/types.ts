export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus = 'Menunggu Pembayaran' | 'Lunas' | 'Dibatalkan' | 'Dikirim' | 'Selesai';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface PaymentDetails {
  bankName?: string;
  vaNumber?: string;
  qrCodeUrl?: string; // QRIS data url
  expiryTime: string;
  paymentCode?: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  paymentMethod: string;
  paymentDetails?: PaymentDetails;
  createdAt: string;
}

export interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  pendingOrdersCount: number;
}
