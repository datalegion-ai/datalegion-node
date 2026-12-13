import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { duplicateTestBodies, setupProblems, sharedProblems, silentTests, swallowingTests } from './_conventions';

// The fleet's test conventions (`_conventions.ts`, a byte-identical vendored copy): every test can fail, none
// swallows an error, none repeats another's body.
const ROOT = process.cwd();

describe('test conventions', () => {
  test('every test can fail', () => {
    expect(silentTests(ROOT)).toEqual([]);
  });

  test('no test swallows an error', () => {
    expect(swallowingTests(ROOT)).toEqual([]);
  });

  test('no two tests share a body', () => {
    expect(duplicateTestBodies(ROOT)).toEqual([]);
  });

  test('lint, types and unused code are checked as in every other repo', () => {
    expect(setupProblems(ROOT)).toEqual([]);
  });

  test('holds the shared conventions on guidance, security checks, keys, comments and JSON', () => {
    expect(sharedProblems(ROOT)).toEqual([]);
  });

  test('the vendored copy carries the shared header', () => {
    const header = readFileSync(join(__dirname, '_conventions.ts'), 'utf8').split('\n')[0];
    expect(header).toBe('// Vendored from the shared test conventions. Do not edit: re-copy it; the upgrade sweep diffs it.');
  });
});
