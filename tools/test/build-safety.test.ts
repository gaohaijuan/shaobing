import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// The Cocos web build compiles without downlevelIteration: spreading a Set or
// Map leaves the collection itself as one element (2026-11-24: the perk tile
// list became "[object Set]" and the popups bundle failed to load).
function sources(dir: string): string[] {
    return readdirSync(dir).flatMap(name => {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) return sources(path);
        return name.endsWith('.ts') ? [path] : [];
    });
}

describe('build safety', () => {
    it('never spreads or for-of iterates a Set or Map in game code', () => {
        const bad = /\.\.\.\s*new\s+(Set|Map)\b|\bof\s+new\s+(Set|Map)\b|Array\.from\(\s*new\s+(Set|Map)\b/;
        const found = sources(resolve(__dirname, '../../assets/scripts')).filter(f => bad.test(readFileSync(f, 'utf8')));
        expect(found).toEqual([]);
    });
});
