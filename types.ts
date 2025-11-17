
export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;

  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  timestamp: string;
}

export interface ProductSuggestion {
  productName: string;
  reason: string;
}
