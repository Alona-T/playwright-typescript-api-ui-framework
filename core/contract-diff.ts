/** Lists what changed between two versions of an OpenAPI specification. */
type Node = Record<string, unknown>;

const METHODS = new Set(['get', 'post', 'put', 'patch', 'delete', 'query']);

export function compareSpecs(saved: object, live: object): string[] {
  const before = describe(saved as Node);
  const after = describe(live as Node);
  const changes: string[] = [];
  for (const [item, value] of after) {
    const old = before.get(item);
    if (old === undefined) changes.push(`added: ${item} (${value})`);
    else if (old !== value) changes.push(`changed: ${item} (${old} → ${value})`);
  }
  for (const item of before.keys()) {
    if (!after.has(item)) changes.push(`removed: ${item}`);
  }
  return changes.sort();
}

/** One line per operation, parameter, status and field. Shared schemas are listed only once. */
function describe(spec: Node): Map<string, string> {
  const lines = new Map<string, string>();

  for (const [template, item] of entries(spec.paths)) {
    for (const [method, operation] of entries(item)) {
      if (!METHODS.has(method)) continue;
      const name = `${method.toUpperCase()} ${template}`;
      lines.set(name, 'operation');
      for (const parameter of (operation.parameters ?? []) as Node[]) {
        const label = nameOf(parameter.$ref) ?? `${text(parameter.name)} in ${text(parameter.in)}`;
        lines.set(`${name} parameter ${label}`, parameter.required ? 'required' : 'optional');
      }
      if (operation.requestBody) addBody(lines, `${name} request`, operation.requestBody as Node);
      for (const [status, response] of entries(operation.responses)) {
        addBody(lines, `${name} → ${status}`, response);
      }
    }
  }

  const { schemas, responses } = (spec.components ?? {}) as Node;
  for (const [name, schema] of entries(schemas)) addSchema(lines, `schema ${name}`, schema);
  for (const [name, response] of entries(responses)) addBody(lines, `response ${name}`, response);
  return lines;
}

function addBody(lines: Map<string, string>, name: string, body: Node): void {
  lines.set(name, nameOf(body.$ref) ?? 'documented');
  for (const [media, { schema }] of entries(body.content)) {
    if (schema) addSchema(lines, `${name} ${media}`, schema as Node);
  }
}

function addSchema(lines: Map<string, string>, name: string, schema: Node): void {
  lines.set(name, signatureOf(schema));
  const required = new Set((schema.required ?? []) as string[]);
  for (const [field, property] of entries(schema.properties)) {
    const path = `${name}/${field}`;
    addSchema(lines, path, property);
    if (required.has(field)) lines.set(path, `${lines.get(path)}, required`);
  }
  if (isNode(schema.items)) addSchema(lines, `${name}/*`, schema.items);
  if (isNode(schema.additionalProperties)) {
    addSchema(lines, `${name}/{any}`, schema.additionalProperties);
  }
  for (const key of ['allOf', 'anyOf', 'oneOf']) {
    const options = (schema[key] ?? []) as Node[];
    options.forEach((option, index) => addSchema(lines, `${name} ${key} ${index + 1}`, option));
  }
}

function signatureOf(schema: Node): string {
  const reference = nameOf(schema.$ref);
  if (reference) return reference;
  const type = Array.isArray(schema.type) ? schema.type.join(' or ') : text(schema.type ?? 'any');
  const parts = [type];
  if (schema.format) parts.push(text(schema.format));
  if (schema.nullable) parts.push('nullable');
  if (schema.enum) parts.push(`one of ${(schema.enum as unknown[]).map(text).join(', ')}`);
  return parts.join(', ');
}

/** "ProductResponse" for "#/components/schemas/ProductResponse". */
function nameOf(reference: unknown): string | undefined {
  return typeof reference === 'string' ? reference.split('/').at(-1) : undefined;
}

function entries(value: unknown): [string, Node][] {
  return isNode(value)
    ? Object.entries(value).filter((entry): entry is [string, Node] => isNode(entry[1]))
    : [];
}

function isNode(value: unknown): value is Node {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : JSON.stringify(value);
}
