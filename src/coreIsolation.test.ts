import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

function lintAsCore(code: string) {
  const file = `src/core/probe-${randomUUID()}.ts`;
  writeFileSync(file, code);
  try {
    const result = spawnSync('npx', ['biome', 'lint', '--colors=off', file], { encoding: 'utf8' });
    if (result.error) throw result.error;
    const output = result.stdout + result.stderr;
    expect(output).toContain('Checked 1 file');
    return { errors: Number(/Found (\d+) error/.exec(output)?.[1] ?? 0), output };
  } finally {
    rmSync(file, { force: true });
  }
}

describe('core isolation lint rules', () => {
  it.each([
    ["import * as THREE from 'three';"],
    ["import { useState } from 'react';"],
    ["import { create } from 'zustand';"],
    ['export const a = Math.random();'],
    ['export const a = Date.now();'],
    ['export const a = new Date();'],
    ['export const a = Date.parse("2020-01-01");'],
    ['export const a = performance.now();'],
    ['export const a = document.title;'],
    ['export const a = localStorage.getItem("k");'],
    ['export const a = fetch("/x");'],
    ['export const a = indexedDB;'],
  ])('rejects %s inside the core', (code) => {
    const { errors, output } = lintAsCore(code);
    expect(errors, output).toBeGreaterThan(0);
    expect(output).toMatch(/noRestricted|plugin/);
  }, 15_000);

  it('accepts pure code with an explicit timestamp', () => {
    expect(lintAsCore('export const a = new Date(1000).getTime();').errors).toBe(0);
  });
});
