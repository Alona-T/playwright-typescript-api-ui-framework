import type { Invoice, InvoicePage, InvoicePayload } from '../schemas/toolshop';
import { BaseService } from './base-service';

export class InvoicesService extends BaseService {
  create(invoice: InvoicePayload) {
    return this.client.post<Invoice>('/invoices', invoice);
  }

  list() {
    return this.client.get<InvoicePage>('/invoices');
  }

  get(invoiceId: string) {
    return this.client.get<Invoice>(`/invoices/${invoiceId}`);
  }
}
