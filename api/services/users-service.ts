import type { CustomerPayload } from '../schemas/toolshop';
import { BaseService } from './base-service';

export class UsersService extends BaseService {
  login(email: string, password: string) {
    return this.client.post('/users/login', { email, password });
  }

  /** Accepts incomplete customers too, for tests that expect a validation error. */
  register(customer: Partial<CustomerPayload>) {
    return this.client.post('/users/register', customer);
  }

  me() {
    return this.client.get('/users/me');
  }

  logout() {
    return this.client.get('/users/logout');
  }

  list() {
    return this.client.get('/users');
  }

  update(userId: string, changes: Partial<CustomerPayload>) {
    return this.client.patch(`/users/${userId}`, changes);
  }

  delete(userId: string) {
    return this.client.delete(`/users/${userId}`);
  }
}
