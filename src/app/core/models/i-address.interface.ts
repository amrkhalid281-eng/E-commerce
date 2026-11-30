export interface IAddress {
    _id: string;
    name: string;
    details: string;
    phone: string;
    city: string;
}

export type IAddressBody = Omit<IAddress, '_id'>;

export interface IAddressResponse {
    status: string;
    message?: string;
    results?: number;
    data: IAddress[];
}