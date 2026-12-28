import { attachment, step } from 'allure-js-commons';

const REDACTED = '***';
const SENSITIVE_KEYS = new Set([
  'access_token',
  'account_number',
  'authorization',
  'cookie',
  'credit_card_number',
  'current_password',
  'cvv',
  'gift_card_number',
  'new_password',
  'password',
  'set-cookie',
  'validation_code',
]);
const MAX_BODY_CHARS = 20_000;

export interface ApiCall {
  method: string;
  url: string;
  requestHeaders: Record<string, string>;
  requestBody?: unknown;
  status?: number;
  responseHeaders?: Record<string, string>;
  responseBody?: unknown;
  durationMs?: number;
  error?: string;
}

/** JSON when the text is JSON, otherwise the text itself. */
export function parseBody(text: string | null): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** For example: "POST /users/login → 200 (85 ms)". */
export function titleOf(call: ApiCall): string {
  const { pathname, search } = new URL(call.url);
  const timing = call.durationMs === undefined ? '' : ` (${Math.round(call.durationMs)} ms)`;
  return `${call.method} ${pathname}${search} → ${call.status ?? 'no response'}${timing}`;
}

/** Adds the call to the report as a step with the request, the response and a cURL command. */
export async function attachApiCall(call: ApiCall): Promise<void> {
  await step(titleOf(call), async () => {
    const attachJson = (name: string, value: unknown) =>
      attachment(name, pretty(value), 'application/json');

    await attachJson('Request', {
      method: call.method,
      url: call.url,
      headers: redact(call.requestHeaders),
      body: redact(call.requestBody),
    });
    if (call.error === undefined) {
      await attachJson('Response', {
        status: call.status,
        headers: redact(call.responseHeaders),
        body: redact(call.responseBody),
      });
    } else {
      await attachment('Error', call.error, 'text/plain');
    }
    await attachment('cURL', asCurl(call), 'text/plain');
  });
}

/** Copy of the value with passwords, tokens and card data replaced. */
export function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      SENSITIVE_KEYS.has(key.toLowerCase()) ? REDACTED : redact(item),
    ]),
  );
}

/** Command that repeats the call. Secrets are masked, so fill them in before running it. */
function asCurl(call: ApiCall): string {
  const parts = ['curl', '-X', call.method, quote(call.url)];
  const headers = redact(call.requestHeaders) as Record<string, string>;
  for (const [name, value] of Object.entries(headers)) {
    parts.push('-H', quote(`${name}: ${value}`));
  }
  if (call.requestBody !== undefined) {
    const body = redact(call.requestBody);
    parts.push('--data', quote(typeof body === 'string' ? body : JSON.stringify(body)));
  }
  return parts.join(' ');
}

function quote(text: string): string {
  return `'${text.replaceAll("'", `'\\''`)}'`;
}

function pretty(value: unknown): string {
  const text = JSON.stringify(value, null, 2);
  if (text.length <= MAX_BODY_CHARS) return text;
  return `${text.slice(0, MAX_BODY_CHARS)}\n... cut, ${text.length} characters in total`;
}
