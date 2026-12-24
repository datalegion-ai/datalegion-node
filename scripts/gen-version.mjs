// Inline package.json's version into src/version.ts so the User-Agent has a
// single source of truth. Run automatically before build and on `npm version`; the release PR
// changes the marked line itself.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const out = `// AUTO-GENERATED from package.json by scripts/gen-version.mjs: bump package.json, never this file.
/** The SDK's version, sent in the User-Agent. */
export const VERSION = '${version}'; // x-release-please-version
`;
writeFileSync(join(root, 'src', 'version.ts'), out);
console.log(`gen-version: wrote src/version.ts (${version})`);
