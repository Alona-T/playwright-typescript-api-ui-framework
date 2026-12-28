import type { BrowserContext, Request } from '@playwright/test';
import { step } from 'allure-js-commons';
import { type ApiCall, attachApiCall, parseBody } from '../../core/api-log';

/** Records the API calls that the browser makes and adds them to the report. */
export class ApiRecorder {
  private readonly calls = new Map<Request, ApiCall>();
  private readonly pending: Promise<void>[] = [];

  constructor(context: BrowserContext, apiUrl: string) {
    context.on('request', (request) => {
      if (!request.url().startsWith(apiUrl)) return;
      this.calls.set(request, {
        method: request.method(),
        url: request.url(),
        requestHeaders: request.headers(),
        requestBody: parseBody(request.postData()),
      });
    });
    context.on('requestfinished', (request) => {
      const call = this.calls.get(request);
      if (call) this.pending.push(this.addResponse(request, call));
    });
    context.on('requestfailed', (request) => {
      const call = this.calls.get(request);
      if (call) call.error = request.failure()?.errorText ?? 'Request failed';
    });
  }

  /** Call this while the context is still open, or the last responses cannot be read. */
  async report(): Promise<void> {
    await Promise.all(this.pending);
    for (const [request, call] of this.calls) {
      // A test can end before the "finished" event of its last call arrives.
      if (call.status === undefined && call.error === undefined) {
        await this.addResponse(request, call);
      }
    }
    if (this.calls.size === 0) return;
    await step(`API calls made by the browser (${this.calls.size})`, async () => {
      for (const call of this.calls.values()) await attachApiCall(call);
    });
  }

  private async addResponse(request: Request, call: ApiCall): Promise<void> {
    const response = request.existingResponse();
    if (!response) {
      call.error = 'Still running when the test ended';
      return;
    }
    call.status = response.status();
    call.responseHeaders = response.headers();
    try {
      call.responseBody = parseBody(await response.text());
    } catch {
      call.responseBody = '<not available: the page moved on before it was read>';
    }
    const { responseEnd } = request.timing();
    if (responseEnd >= 0) call.durationMs = responseEnd;
  }
}
