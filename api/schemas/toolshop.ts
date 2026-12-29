/**
 * Short names for the types generated from the OpenAPI specification of the shop.
 * No fields are written by hand here: `npm run contract:update` keeps them up to date.
 */
import type { components, paths } from '../contract/types';

type Schemas = components['schemas'];
type Json<Response> = Response extends { content: { 'application/json': infer Body } }
  ? Body
  : never;

// Responses
export type Brand = Schemas['BrandResponse'];
export type CartRef = Json<paths['/carts']['post']['responses'][201]>;
export type Invoice = Schemas['InvoiceResponse'];
export type InvoicePage = Json<paths['/invoices']['get']['responses'][200]>;
export type Message = Json<paths['/payment/check']['post']['responses'][200]>;
export type PostcodeLookup = Json<paths['/postcode-lookup']['get']['responses'][200]>;
export type Product = Schemas['ProductResponse'];
export type ProductPage = Json<paths['/products']['get']['responses'][200]>;
export type Token = Json<paths['/users/login']['post']['responses'][200]>;
export type User = Schemas['UserResponse'];

// Request bodies
export type Address = Omit<NonNullable<Schemas['UserRequest']['address']>, 'house_number'>;
export type BrandPayload = Schemas['BrandRequest'];
export type CustomerPayload = Required<Omit<Schemas['UserRequest'], 'address'>> & {
  address: Address;
};
export type InvoicePayload = Schemas['InvoiceRequest'];
export type PaymentDetails = InvoicePayload['payment_details'];
export type PaymentMethod = InvoicePayload['payment_method'];
