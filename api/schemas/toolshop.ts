/** Response bodies as Zod schemas, request bodies as types. */
import { z } from 'zod';

const NamedRef = z.object({ id: z.string(), name: z.string() });

export const Token = z.object({
  access_token: z.string(),
  token_type: z.literal('bearer'),
  expires_in: z.number(),
});

export const Status = z.object({ version: z.string().min(1) });

export const User = z.object({
  id: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string(),
});
export type User = z.infer<typeof User>;

export const Brand = z.object({ id: z.string(), name: z.string(), slug: z.string() });
export type Brand = z.infer<typeof Brand>;

export const Product = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  is_rental: z.boolean(),
  is_location_offer: z.boolean(),
  in_stock: z.boolean(),
  is_eco_friendly: z.boolean(),
  category: NamedRef,
  brand: NamedRef,
});
export type Product = z.infer<typeof Product>;

export const CartRef = z.object({ id: z.string() });

export const Cart = z.object({
  id: z.string(),
  cart_items: z.array(z.object({ product_id: z.string(), quantity: z.number() })),
});

export const Invoice = z.object({
  id: z.string(),
  invoice_number: z.string(),
  subtotal: z.number(),
  total: z.number(),
});

export const Favorite = z.object({ id: z.string(), product_id: z.string() });

export const PostcodeLookup = z.object({
  street: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
});

export const Message = z.object({ message: z.string() });

/** Body of a 422 from the payment API: messages per field. */
export const ValidationErrors = z.object({ errors: z.record(z.string(), z.array(z.string())) });

/** Body of a 409 or 422 from the registration API: messages per field, without a wrapper. */
export const FieldErrors = z.record(z.string(), z.array(z.string()));

export function pageOf<Item extends z.ZodType>(item: Item) {
  return z.object({
    current_page: z.number(),
    last_page: z.number(),
    per_page: z.number(),
    total: z.number(),
    data: z.array(item),
  });
}

export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
}

export interface CustomerPayload {
  first_name: string;
  last_name: string;
  address: Address;
  phone: string;
  dob: string;
  email: string;
  password: string;
}

export interface BrandPayload {
  name: string;
  slug: string;
}

export type PaymentMethod =
  'bank-transfer' | 'cash-on-delivery' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';

export type PaymentDetails = Record<string, string>;

export interface InvoicePayload {
  cart_id: string;
  billing_street: string;
  billing_city: string;
  billing_state: string;
  billing_country: string;
  billing_postal_code: string;
  payment_method: PaymentMethod;
  payment_details: PaymentDetails;
}
