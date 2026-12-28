import type { PaymentDetails, PaymentMethod } from '../schemas/toolshop';
import { BaseService } from './base-service';

export class PaymentsService extends BaseService {
  check(method: PaymentMethod, details: PaymentDetails) {
    return this.client.post('/payment/check', {
      payment_method: method,
      payment_details: details,
    });
  }
}
