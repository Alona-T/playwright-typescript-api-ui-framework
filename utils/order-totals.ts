import type { Product } from '../api/schemas/toolshop';
import { Price } from './price';

const ECO_DISCOUNT_PERCENT = 5;

/** What an order of one product should cost, to compare with the invoice. */
export class OrderTotals {
  constructor(
    private readonly product: Product,
    private readonly quantity: number,
  ) {}

  get subtotal(): Price {
    return new Price(this.product.price).times(this.quantity);
  }

  /** The shop gives a discount on eco-friendly products. */
  get total(): Price {
    const discount = this.product.is_eco_friendly ? ECO_DISCOUNT_PERCENT : 0;
    return this.subtotal.minusPercent(discount);
  }
}
