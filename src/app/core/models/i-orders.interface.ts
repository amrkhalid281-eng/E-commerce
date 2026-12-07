import { IShippingAddress } from './i-checkout.interface';

export interface IOrderProduct {
  _id: string;
  id?: string;
  title: string;
  imageCover: string;
  ratingsAverage?: number;
  ratingsQuantity?: number;
  category?: {
    _id: string;
    name: string;
    slug?: string;
    image?: string;
  };
  brand?: {
    _id: string;
    name: string;
    slug?: string;
    image?: string;
  };
}

export interface IOrderCartItem {
  _id: string;
  count: number;
  price: number;
  product: IOrderProduct;
}

export interface IOrderUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
}

export interface IOrder {
  _id: string;
  id?: number;
  user: IOrderUser;
  cartItems: IOrderCartItem[];
  shippingAddress?: IShippingAddress;
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: 'cash' | 'card' | string;
  isPaid: boolean;
  isDelivered: boolean;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}
