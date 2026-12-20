import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

// Type-checks the packed tarball the way a customer's project would: installed from npm, with
// skipLibCheck off and no @types/node, once as an ES module and once as CommonJS.
const root = resolve(__dirname, '..');
const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');
const usage = `const client = new DataLegion({ apiKey: 'k' });
const notFound: DataLegionError = new NotFoundError('not_found', 'No match');
// Discover pages by cursor: the published types must take it
export const nextPage = (cursor: string) => client.person.discover({ cursor, query: 'nurses in Ohio' });
export const checks = [client.person, notFound.statusCode];
`;

let work: string;

const project = (name: string, type: 'commonjs' | 'module', source: string): string => {
  const dir = join(work, name);
  mkdirSync(join(dir, 'node_modules', 'datalegion'), { recursive: true });
  execFileSync('tar', ['-xzf', join(work, 'datalegion.tgz'), '-C', join(dir, 'node_modules', 'datalegion'), '--strip-components=1']);
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ type }));
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      lib: ['ES2022', 'DOM'],
      module: 'nodenext',
      moduleResolution: 'nodenext',
      noEmit: true,
      skipLibCheck: false,
      strict: true,
      target: 'ES2022',
      types: [],
    },
    files: ['index.ts'],
  }));
  writeFileSync(join(dir, 'index.ts'), source);
  return dir;
};

const typecheck = (dir: string): string => {
  try {
    execFileSync(process.execPath, [tsc, '-p', dir], { encoding: 'utf8' });
    return '';
  } catch (err) {
    return String((err as { stdout?: string }).stdout ?? err);
  }
};

describe('published types', () => {
  beforeAll(() => {
    work = mkdtempSync(join(tmpdir(), 'datalegion-types-'));
    execFileSync('bun', ['run', 'build'], { cwd: root, stdio: 'ignore' });
    execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', work], { cwd: root, stdio: 'ignore' });
    // Read the tarball from the fresh directory, not npm's output: npm 10 (Node 22) runs the
    // prepare script even with --ignore-scripts, and its log lines come before any JSON.
    const tarball = readdirSync(work).find((f) => f.endsWith('.tgz'));
    if (!tarball) { throw new Error('npm pack wrote no tarball'); }
    renameSync(join(work, tarball), join(work, 'datalegion.tgz'));
  });

  afterAll(() => {
    rmSync(work, { force: true, recursive: true });
  });

  test('an ES module project gets the ESM declarations, and the default export constructs', () => {
    const dir = project('esm', 'module', `import DataLegion, { DataLegionError, NotFoundError } from 'datalegion';\n${usage}`);
    expect(typecheck(dir)).toBe('');
  });

  test('enrich answers one best match: no multiple_results, no limit on bulk', () => {
    const source = `import DataLegion, { type CompanyResponse, type PersonResponse } from 'datalegion';
const client = new DataLegion({ apiKey: 'k' });
export const person: Promise<PersonResponse> = client.person.enrich({ email: 'a@example.com' });
export const company: Promise<CompanyResponse> = client.company.enrich({ domain: 'example.com' });
// @ts-expect-error enrich answers one best match: no multiple_results
client.person.enrich({ email: 'a@example.com', multiple_results: true });
// @ts-expect-error no limit on bulk enrich
client.company.bulkEnrich({ items: [{ domain: 'example.com' }], limit: 3 });
`;
    expect(typecheck(project('one-match', 'module', source))).toBe('');
  });

  test('the NPI taxonomy type is exported and the person carries the four NPI fields', () => {
    const source = `import { type NpiTaxonomy, type PersonResponse } from 'datalegion';
export const taxonomy: NpiTaxonomy = {
  code: '207QA0505X',
  grouping: 'allopathic & osteopathic physicians',
  classification: 'family medicine',
  specialization: 'adult medicine',
  primary: true,
  license_state_codes: ['US-CA'],
};
export const person: PersonResponse = {
  legion_id: 'p1',
  npi: '9000000015',
  npi_primary_taxonomy_code: '207QA0505X',
  npi_enumeration_date: '2006-05-23',
  npi_taxonomies: [taxonomy],
  npi_credentials: ['MD'],
} as PersonResponse;
export const states: string[] | undefined = person.npi_taxonomies?.[0]?.license_state_codes;
// the lists are never null: an optional list, never \`| null\`
export const credentials: string[] | undefined = person.npi_credentials;
export const taxonomies: NpiTaxonomy[] | undefined = person.npi_taxonomies;
// @ts-expect-error license states are a list, never null
export const bad: NpiTaxonomy = { ...taxonomy, license_state_codes: null };
`;
    expect(typecheck(project('npi', 'module', source))).toBe('');
  });

  test('a CommonJS project type-checks without @types/node', () => {
    const dir = project('cjs', 'commonjs', `import { DataLegion, DataLegionError, NotFoundError } from 'datalegion';\n${usage}`);
    expect(typecheck(dir)).toBe('');
  });
});
