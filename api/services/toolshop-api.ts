import type { ApiClient } from '../../core/api-client';
import { BrandsService } from './brands-service';
import { CartsService } from './carts-service';
import { InvoicesService } from './invoices-service';
import { PaymentsService } from './payments-service';
import { ProductsService } from './products-service';
import { SystemService } from './system-service';
import { UsersService } from './users-service';

/** All services for one caller: a guest, or a user when the client carries a token. */
export class ToolshopApi {
  readonly brands: BrandsService;
  readonly carts: CartsService;
  readonly invoices: InvoicesService;
  readonly payments: PaymentsService;
  readonly products: ProductsService;
  readonly system: SystemService;
  readonly users: UsersService;

  constructor(private readonly client: ApiClient) {
    this.brands = new BrandsService(client);
    this.carts = new CartsService(client);
    this.invoices = new InvoicesService(client);
    this.payments = new PaymentsService(client);
    this.products = new ProductsService(client);
    this.system = new SystemService(client);
    this.users = new UsersService(client);
  }

  withToken(token: string): ToolshopApi {
    return new ToolshopApi(this.client.withToken(token));
  }
}
