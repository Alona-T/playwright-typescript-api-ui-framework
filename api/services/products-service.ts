import type { Product, ProductPage } from '../schemas/toolshop';
import { BaseService } from './base-service';

export type ProductSort = `${'name' | 'price'},${'asc' | 'desc'}`;

interface ProductFilter {
  page?: number;
  sort?: ProductSort;
  /** Lowest and highest price. */
  priceBetween?: [number, number];
}

export class ProductsService extends BaseService {
  list({ page = 1, sort, priceBetween }: ProductFilter = {}) {
    return this.client.get<ProductPage>('/products', {
      page,
      ...(sort && { sort }),
      ...(priceBetween && { between: `price,${priceBetween.join(',')}` }),
    });
  }

  search(query: string) {
    return this.client.get<ProductPage>('/products/search', { q: query });
  }

  get(productId: string) {
    return this.client.get<Product>(`/products/${productId}`);
  }
}
