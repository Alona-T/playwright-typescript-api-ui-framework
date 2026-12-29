import { readFileSync } from 'node:fs';
import path from 'node:path';
import addFormats from 'ajv-formats';
import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020';

/** Name of the attachment that carries the result of one test to the contract reporter. */
export const CONTRACT_ATTACHMENT = 'API contract';
/** Name of the attachment with the changes in the published specification. */
export const SPEC_CHANGES_ATTACHMENT = 'API specification changes';

export interface ContractResult {
  /** Operations in the specification, to calculate coverage. */
  documented: number;
  /** Documented operations that the test called, such as "GET /products/{productId}". */
  called: string[];
  /** Differences between the responses and the specification. */
  mismatches: string[];
}

interface SpecResponse {
  $ref?: string;
  content?: Record<string, { schema?: object }>;
}

interface Spec {
  paths: Record<string, Record<string, { responses?: Record<string, SpecResponse> }>>;
}

/** Any part of the specification. */
type Node = Record<string, unknown>;

interface Operation {
  name: string;
  method: string;
  /** JSON pointer to the operation in the specification. */
  pointer: string;
  pattern: RegExp;
  parameters: number;
  responses: Record<string, SpecResponse>;
}

const METHODS = new Set(['get', 'post', 'put', 'patch', 'delete']);

/** An OpenAPI specification that responses can be compared with. */
export class Contract {
  private static readonly loaded = new Map<string, Contract>();

  private readonly ajv = new Ajv2020({ strict: false, allErrors: true, validateSchema: false });
  private readonly validators = new Map<string, ValidateFunction>();
  private readonly operations: Operation[];

  private constructor(readonly spec: Spec) {
    addFormats(this.ajv);
    this.ajv.addSchema(withExactFields(spec), 'spec');
    this.operations = operationsOf(spec);
  }

  /** Reads the file once per worker. The path is relative to the project root. */
  static load(file: string): Contract {
    let contract = this.loaded.get(file);
    if (!contract) {
      const text = readFileSync(path.join(__dirname, '..', file), 'utf8');
      contract = new Contract(JSON.parse(text) as Spec);
      this.loaded.set(file, contract);
    }
    return contract;
  }

  get size(): number {
    return this.operations.length;
  }

  /** Compares one response with the specification. */
  check(method: string, urlPath: string, status: number, body: unknown) {
    const operation = this.operations.find(
      (item) => item.method === method && item.pattern.test(urlPath),
    );
    if (!operation) {
      return { operation: undefined, mismatches: [`${method} ${urlPath}: not documented`] };
    }

    const title = `${operation.name} → ${status}`;
    const response = operation.responses[status];
    if (!response) return { operation, mismatches: [`${title}: status not documented`] };

    const validate = this.validatorFor(operation, status, response);
    if (!validate || validate(body)) return { operation, mismatches: [] };
    const mismatches = (validate.errors ?? []).map(({ instancePath, keyword, params, message }) => {
      // The same problem in every item of a list is one problem.
      const field = instancePath.replace(/\/\d+(?=\/|$)/g, '/*');
      if (keyword === 'additionalProperties') {
        return `${title}: ${field}/${params.additionalProperty} is not documented`;
      }
      if (keyword === 'required') return `${title}: ${field}/${params.missingProperty} is missing`;
      return `${title}: ${field || 'body'} ${message}`;
    });
    return { operation, mismatches };
  }

  private validatorFor(operation: Operation, status: number, response: SpecResponse) {
    const pointer = response.$ref ?? `${operation.pointer}/responses/${status}`;
    const media = 'application/json';
    const documented = resolvePointer(this.spec, pointer) as SpecResponse;
    if (!documented.content?.[media]?.schema) return undefined;

    let validator = this.validators.get(pointer);
    if (!validator) {
      const $ref = `spec${pointer}/content/${escapePointer(media)}/schema`;
      validator = this.ajv.compile({ $ref });
      this.validators.set(pointer, validator);
    }
    return validator;
  }
}

/** Collects the contract results of one test. */
export class ContractRecorder {
  private readonly called = new Set<string>();
  private readonly mismatches = new Set<string>();

  constructor(private readonly contract: Contract) {}

  record(method: string, urlPath: string, status: number, body: unknown): void {
    const { operation, mismatches } = this.contract.check(method, urlPath, status, body);
    if (operation) this.called.add(operation.name);
    for (const mismatch of mismatches) this.mismatches.add(mismatch);
  }

  get result(): ContractResult {
    return {
      documented: this.contract.size,
      called: [...this.called],
      mismatches: [...this.mismatches],
    };
  }
}

/**
 * Copy of the specification in which responses must have exactly the documented fields. Plain
 * OpenAPI accepts any extra field, and a missing one too unless it is marked as required.
 */
function withExactFields(spec: Spec): Spec {
  const copy = structuredClone(spec);
  const combined = new Set<unknown>();

  const visit = (node: unknown, action: (node: Node) => void): void => {
    if (node === null || typeof node !== 'object') return;
    if (!Array.isArray(node)) action(node as Node);
    for (const child of Object.values(node)) visit(child, action);
  };

  // Parts of an allOf each describe only some of the fields, so they stay as they are.
  visit(copy, ({ allOf }) => {
    if (!Array.isArray(allOf)) return;
    for (const part of allOf as Node[]) {
      combined.add(part);
      if (typeof part.$ref === 'string') combined.add(resolvePointer(copy, part.$ref));
    }
  });
  visit(copy, (node) => {
    if (node.type !== 'object' || !node.properties || node.allOf || combined.has(node)) return;
    node.additionalProperties ??= false;
    node.required ??= Object.keys(node.properties);
  });
  return copy;
}

function resolvePointer(root: object, pointer: string): unknown {
  const keys = pointer.replace('#/', '').split('/').map(unescapePointer);
  return keys.reduce<unknown>((node, key) => (node as Node)[key], root);
}

function operationsOf(spec: Spec): Operation[] {
  const operations: Operation[] = [];
  for (const [template, item] of Object.entries(spec.paths)) {
    for (const [key, { responses = {} }] of Object.entries(item)) {
      if (!METHODS.has(key)) continue;
      const method = key.toUpperCase();
      operations.push({
        name: `${method} ${template}`,
        method,
        pointer: `#/paths/${escapePointer(template)}/${key}`,
        pattern: patternOf(template),
        parameters: template.split('{').length - 1,
        responses,
      });
    }
  }
  // Fixed paths first, so /products/search is not taken for /products/{productId}.
  return operations.sort((a, b) => a.parameters - b.parameters);
}

function patternOf(template: string): RegExp {
  const parts = template.split(/\{[^}]+\}/).map(escapeRegExp);
  return new RegExp(`^${parts.join('[^/]+')}$`);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function escapePointer(key: string): string {
  return encodeURIComponent(key.replaceAll('~', '~0').replaceAll('/', '~1'));
}

function unescapePointer(key: string): string {
  return decodeURIComponent(key).replaceAll('~1', '/').replaceAll('~0', '~');
}
