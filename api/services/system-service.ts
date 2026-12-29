import type { PostcodeLookup } from '../schemas/toolshop';
import { BaseService } from './base-service';

export class SystemService extends BaseService {
  postcodeLookup(country: string, postcode: string) {
    return this.client.get<PostcodeLookup>('/postcode-lookup', { country, postcode });
  }
}
