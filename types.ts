export interface Product {
    id: string;
    barcode?: string;
    name: string;
    category: string;
    price: number;
    costPrice: number;
    stock: number;
    image: string;
    description?: string;
    // New Fields for Smart Variants
    availableSizes: string[];
    availableColors: string[];
  }
  
  export interface CartItem extends Product {
    quantity: number;
    selectedSize: string;
    selectedColor: string;
    cartId: string; // Unique ID for cart item (product + variants)
  }
  
  export interface Sale {
    id: string;
    items: CartItem[];
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    profit: number;
    date: string;
    paymentMethod: 'cash' | 'card';
  }

  export interface StoreSettings {
    storeName: string;
    address: string;
    phone: string;
    taxRate: number;
    currency: string;
    footerMessage: string;
  }
  
  export enum View {
    DASHBOARD = 'DASHBOARD',
    POS = 'POS',
    INVENTORY = 'INVENTORY',
    SETTINGS = 'SETTINGS'
  }
  
  export const CATEGORIES = [
    'Nike',
    'Adidas',
    'Puma',
    'New Balance',
    'Running',
    'Jordan',
    'Casual',
    'Boots',
    'Accessories'
  ];