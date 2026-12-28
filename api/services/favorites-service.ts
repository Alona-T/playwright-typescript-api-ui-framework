import { BaseService } from './base-service';

export class FavoritesService extends BaseService {
  list() {
    return this.client.get('/favorites');
  }

  add(productId: string) {
    return this.client.post('/favorites', { product_id: productId });
  }

  delete(favoriteId: string) {
    return this.client.delete(`/favorites/${favoriteId}`);
  }
}
