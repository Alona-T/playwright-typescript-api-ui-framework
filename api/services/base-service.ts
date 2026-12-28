import type { ApiClient } from '../../core/api-client';

/** Parent of all services: one class per API resource, one method per request. */
export abstract class BaseService {
  constructor(protected readonly client: ApiClient) {}
}
