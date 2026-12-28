import { BaseService } from './base-service';

export class CartsService extends BaseService {
  create() {
    return this.client.post('/carts', {});
  }

  get(cartId: string) {
    return this.client.get(`/carts/${cartId}`);
  }

  addItem(cartId: string, productId: string, quantity = 1) {
    return this.client.post(`/carts/${cartId}`, { product_id: productId, quantity });
  }

  setQuantity(cartId: string, productId: string, quantity: number) {
    return this.client.put(`/carts/${cartId}/product/quantity`, {
      product_id: productId,
      quantity,
    });
  }

  removeItem(cartId: string, productId: string) {
    return this.client.delete(`/carts/${cartId}/product/${productId}`);
  }

  delete(cartId: string) {
    return this.client.delete(`/carts/${cartId}`);
  }
}
