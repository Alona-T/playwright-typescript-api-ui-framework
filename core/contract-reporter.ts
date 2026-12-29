import { appendFileSync } from 'node:fs';
import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { CONTRACT_ATTACHMENT, type ContractResult, SPEC_CHANGES_ATTACHMENT } from './contract';

/** Sums up the contract results of all tests, in the terminal and on the GitHub run page. */
export default class ContractReporter implements Reporter {
  private specChanges: string[] = [];
  private documented = 0;
  private readonly called = new Set<string>();
  private readonly mismatches = new Set<string>();

  constructor(private readonly options: { strict?: boolean } = {}) {}

  onTestEnd(_test: TestCase, { attachments }: TestResult): void {
    const read = (attachment: string) =>
      attachments.find(({ name }) => name === attachment)?.body?.toString();

    const changes = read(SPEC_CHANGES_ATTACHMENT);
    if (changes) this.specChanges = JSON.parse(changes) as string[];

    const body = read(CONTRACT_ATTACHMENT);
    if (!body) return;
    const result = JSON.parse(body) as ContractResult;
    this.documented = result.documented;
    for (const operation of result.called) this.called.add(operation);
    for (const mismatch of result.mismatches) this.mismatches.add(mismatch);
  }

  onEnd(): Promise<{ status?: FullResult['status'] }> {
    if (this.specChanges.length > 0) {
      print(
        'API specification changed',
        'Review the changes, then accept them with `npm run contract:update`.',
        this.specChanges,
      );
    }
    if (this.documented > 0) {
      print(
        'API contract',
        `${this.called.size} of ${this.documented} documented operations called, differences: ${this.mismatches.size}`,
        byResponse(this.mismatches),
      );
    }

    const found = this.mismatches.size + this.specChanges.length > 0;
    return Promise.resolve(this.options.strict && found ? { status: 'failed' } : {});
  }
}

/** One line per response, with all its differences. */
function byResponse(mismatches: Iterable<string>): string[] {
  const lines = new Map<string, string[]>();
  for (const mismatch of [...mismatches].sort()) {
    const [response = '', ...difference] = mismatch.split(': ');
    lines.set(response, [...(lines.get(response) ?? []), difference.join(': ')]);
  }
  return [...lines].map(([response, differences]) => `${response}: ${differences.join('; ')}`);
}

function print(title: string, summary: string, items: string[]): void {
  console.log(['', `${title}: ${summary}`, ...items.map((item) => `  - ${item}`)].join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) {
    const lines = [`### ${title}`, '', summary, '', ...items.map((item) => `- \`${item}\``), ''];
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
  }
}
