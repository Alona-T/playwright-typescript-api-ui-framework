import type { InvoicePayload } from '../schemas/toolshop';
import { BaseService } from './base-service';

export class InvoicesService extends BaseService {
  create(invoice: InvoicePayload) {
    return this.client.post('/invoices', invoice);
  }

  list() {
    return this.client.get('/invoices');
  }

  get(invoiceId: string) {
    return this.client.get(`/invoices/${invoiceId}`);
  }
}
