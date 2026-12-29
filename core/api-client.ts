import type { APIRequestContext } from '@playwright/test';
import { type ApiCall, attachApiCall, parseBody, redact, titleOf } from './api-log';
import type { ContractRecorder } from './contract';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type Params = Record<string, string | number | boolean>;

/** What a service method returns. Tests decide which status they expect. */
export class ApiResponse<Body = unknown> {
  constructor(
    private readonly call: ApiCall,
    readonly status: number,
  ) {}

  /** Typed from the specification. The contract check compares the real content. */
  get body(): Body {
    return this.call.responseBody as Body;
  }

  /** The call and the response body, to explain a failure. */
  describe(): string {
    return `${titleOf(this.call)}\nBody: ${JSON.stringify(redact(this.body))}`;
  }

  /** For fixtures, which prepare data. Tests use `expect(response).toHaveStatus(200)`. */
  expectStatus(expected: number): this {
    if (this.status !== expected) throw new Error(`Expected ${expected}, got ${this.describe()}`);
    return this;
  }
}

/** Thin layer over Playwright's APIRequestContext: auth, logging, contract and typed responses. */
export class ApiClient {
  constructor(
    private readonly context: APIRequestContext,
    private readonly baseUrl: string,
    private readonly contract?: ContractRecorder,
    private readonly token?: string,
  ) {}

  withToken(token: string): ApiClient {
    return new ApiClient(this.context, this.baseUrl, this.contract, token);
  }

  get<Body>(path: string, params?: Params): Promise<ApiResponse<Body>> {
    return this.send('GET', path, { params });
  }

  post<Body>(path: string, body?: object): Promise<ApiResponse<Body>> {
    return this.send('POST', path, { body });
  }

  put<Body>(path: string, body: object): Promise<ApiResponse<Body>> {
    return this.send('PUT', path, { body });
  }

  patch<Body>(path: string, body: object): Promise<ApiResponse<Body>> {
    return this.send('PATCH', path, { body });
  }

  delete<Body>(path: string): Promise<ApiResponse<Body>> {
    return this.send('DELETE', path);
  }

  private async send<Body>(
    method: Method,
    path: string,
    { params, body }: { params?: Params; body?: object } = {},
  ): Promise<ApiResponse<Body>> {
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
      this.contract?.record(method, path, response.status(), call.responseBody);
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
