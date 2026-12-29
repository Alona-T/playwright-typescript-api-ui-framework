import type { Brand, BrandPayload } from '../schemas/toolshop';
import { BaseService } from './base-service';

export class BrandsService extends BaseService {
  create(brand: BrandPayload) {
    return this.client.post<Brand>('/brands', brand);
  }

  get(brandId: string) {
    return this.client.get<Brand>(`/brands/${brandId}`);
  }

  update(brandId: string, changes: Partial<BrandPayload>) {
    return this.client.patch(`/brands/${brandId}`, changes);
  }

  delete(brandId: string) {
    return this.client.delete(`/brands/${brandId}`);
  }
}
