/** An amount in dollars, written the way the shop shows it. */
export class Price {
  constructor(readonly amount: number) {}

  times(quantity: number): Price {
    return new Price(this.amount * quantity);
  }

  /** A discount of 5 percent is `minusPercent(5)`. */
  minusPercent(percent: number): Price {
    return new Price(this.amount * (1 - percent / 100));
  }

  /** For example "$14.15". */
  toString(): string {
    return `$${this.amount.toFixed(2)}`;
  }
}
