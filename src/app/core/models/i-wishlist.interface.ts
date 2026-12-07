import { IProducts } from './i-products.interface';

export interface IWishlist {
  status: string;
  count: number;
  data: IProducts[];
}

export interface IWishlistMutation {
  status: string;
  message: string;
  data: string[];
}
