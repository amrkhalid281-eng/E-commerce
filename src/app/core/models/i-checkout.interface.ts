export interface IShippingAddress {
    details: string;
    phone: string;
    city: string;
}

export interface ICartItem {
    _id: string;
    count: number;
    price: number;
    product: {
        _id: string;
        title: string;
        imageCover: string;
    };
}

export interface ICartResponse {
    status: string;
    numOfCartItems: number;
    cartId: string;
    data: {
        _id: string;
        products: ICartItem[];
        totalCartPrice: number;
    };
}

export interface IOrderResponse {
    status: string;
    message?: string;
    data?: unknown;
}

export interface ICheckoutSessionResponse {
    status: string;
    session: {
        url: string;
        id?: string;
    };
}