import type { Product } from '../api/schemas/toolshop';
import { Price } from './price';

export type SortDirection = 'asc' | 'desc';

/** Reads what tests compare from a list of products. */
export class ProductList {
  constructor(private readonly products: Product[]) {}

  get ids(): string[] {
    return this.products.map(({ id }) => id);
  }

  get names(): string[] {
    return this.products.map(({ name }) => name);
  }

  get prices(): number[] {
    return this.products.map(({ price }) => price);
  }

  /** The prices as the shop shows them, such as "$14.15". */
  get priceLabels(): string[] {
    return this.prices.map((price) => new Price(price).toString());
  }

  pricesSorted(direction: SortDirection): number[] {
    return this.prices.toSorted((a, b) => (direction === 'asc' ? a - b : b - a));
  }
}
