import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// The Cocos web build compiles spreads loosely: [...x] becomes [].concat(x),
// so spreading anything but an array leaves x itself as one element
// (2026-11-24: the perk tile list became "[object Set]" and the popups
// bundle failed to load; a spread string measured every price as one digit).
// Spreads in game code are checked against their types.
function badSpreads(): string[] {
    const config = resolve(__dirname, 'tsconfig.view.json');
    const parsed = ts.getParsedCommandLineOfConfigFile(config, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined })!;
    const program = ts.createProgram(parsed.fileNames, parsed.options);
    const checker = program.getTypeChecker();
    const isArray = (t: ts.Type): boolean =>
        t.isUnion() ? t.types.every(isArray) : checker.isArrayType(t) || checker.isTupleType(t);
    const bad: string[] = [];
    for (const file of program.getSourceFiles()) {
        if (!file.fileName.includes('/assets/scripts/')) continue;
        const visit = (n: ts.Node): void => {
            if (ts.isSpreadElement(n) && !isArray(checker.getTypeAtLocation(n.expression))) {
                const { line } = file.getLineAndCharacterOfPosition(n.getStart());
                bad.push(`${file.fileName.split('/assets/scripts/')[1]}:${line + 1} ${n.getText()}`);
            }
            ts.forEachChild(n, visit);
        };
        visit(file);
    }
    return bad;
}

describe('build safety', () => {
    // Needs the Cocos typings (tools/cc-types, untracked): without them every
    // cc type is unresolved and each spread looks bad. Not on CI; run locally.
    it.skipIf(!existsSync(resolve(__dirname, '../cc-types/cc.d.ts')))('spreads only arrays in game code', () => {
        expect(badSpreads()).toEqual([]);
    });
});
