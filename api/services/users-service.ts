import type { CustomerPayload, Token, User } from '../schemas/toolshop';
import { BaseService } from './base-service';

export class UsersService extends BaseService {
  login(email: string, password: string) {
    return this.client.post<Token>('/users/login', { email, password });
  }

  register(customer: CustomerPayload) {
    return this.client.post<User>('/users/register', customer);
  }

  me() {
    return this.client.get<User>('/users/me');
  }

  list() {
    return this.client.get('/users');
  }

  delete(userId: string) {
    return this.client.delete(`/users/${userId}`);
  }
}
