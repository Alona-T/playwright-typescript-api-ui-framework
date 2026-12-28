import { BaseService } from './base-service';

export class SystemService extends BaseService {
  status() {
    return this.client.get('/status');
  }

  postcodeLookup(country: string, postcode: string) {
    return this.client.get('/postcode-lookup', { country, postcode });
  }
}
