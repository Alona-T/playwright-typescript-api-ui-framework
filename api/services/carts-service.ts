import type { CartRef } from '../schemas/toolshop';
import { BaseService } from './base-service';

export class CartsService extends BaseService {
  create() {
    return this.client.post<CartRef>('/carts', {});
  }

  addItem(cartId: string, productId: string, quantity = 1) {
    return this.client.post(`/carts/${cartId}`, { product_id: productId, quantity });
  }

  delete(cartId: string) {
    return this.client.delete(`/carts/${cartId}`);
  }
}
