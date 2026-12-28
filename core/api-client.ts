import type { APIRequestContext } from '@playwright/test';
import type { z } from 'zod';
import { type ApiCall, attachApiCall, parseBody, redact, titleOf } from './api-log';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type Params = Record<string, string | number | boolean>;

/** What a service method returns. Tests decide which status they expect. */
export class ApiResponse {
  constructor(
    private readonly call: ApiCall,
    readonly status: number,
  ) {}

  get body(): unknown {
    return this.call.responseBody;
  }

  expectStatus(expected: number): this {
    if (this.status !== expected) {
      const body = JSON.stringify(redact(this.body));
      throw new Error(`Expected ${expected}, got ${titleOf(this.call)}\nBody: ${body}`);
    }
    return this;
  }

  /** Validates the body against a Zod schema, so a contract change fails the test. */
  as<Schema extends z.ZodType>(schema: Schema): z.infer<Schema> {
    return schema.parse(this.body);
  }
}

/** Thin layer over Playwright's APIRequestContext: auth, logging and typed responses. */
export class ApiClient {
  constructor(
    private readonly context: APIRequestContext,
    private readonly baseUrl: string,
    private readonly token?: string,
  ) {}

  withToken(token: string): ApiClient {
    return new ApiClient(this.context, this.baseUrl, token);
  }

  get(path: string, params?: Params): Promise<ApiResponse> {
    return this.send('GET', path, { params });
  }

  post(path: string, body?: object): Promise<ApiResponse> {
    return this.send('POST', path, { body });
  }

  put(path: string, body: object): Promise<ApiResponse> {
    return this.send('PUT', path, { body });
  }

  patch(path: string, body: object): Promise<ApiResponse> {
    return this.send('PATCH', path, { body });
  }

  delete(path: string): Promise<ApiResponse> {
    return this.send('DELETE', path);
  }

  private async send(
    method: Method,
    path: string,
    { params, body }: { params?: Params; body?: object } = {},
  ): Promise<ApiResponse> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;
    if (body) headers['Content-Type'] = 'application/json';

    const call: ApiCall = {
      method,
      url: `${this.baseUrl}${path}`,
      requestHeaders: headers,
      requestBody: body,
    };
    const started = performance.now();
    try {
      const response = await this.context.fetch(call.url, { method, headers, params, data: body });
      call.url = response.url();
      call.status = response.status();
      call.responseHeaders = response.headers();
      call.responseBody = parseBody(await response.text());
      return new ApiResponse(call, response.status());
    } catch (error) {
      call.error = String(error);
      throw error;
    } finally {
      call.durationMs = performance.now() - started;
      await attachApiCall(call);
    }
  }
}
