import { describe, expect, it, vi } from 'vitest';
import { resolveHotkey } from './use-hotkeys';
import type { HotkeyEvent } from './use-hotkeys';

function element(
    tagName: string,
    { editable = false, inDialog = false } = {},
): EventTarget {
    return {
        tagName,
        isContentEditable: editable,
        closest: (selector: string) =>
            inDialog && selector === '[role="dialog"]' ? {} : null,
    } as unknown as EventTarget;
}

function press(key: string, overrides: Partial<HotkeyEvent> = {}): HotkeyEvent {
    return {
        key,
        repeat: false,
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        target: element('BODY'),
        ...overrides,
    };
}

describe('resolveHotkey', () => {
    const approve = vi.fn();
    const help = vi.fn();
    const bindings = { v: approve, '?': help };

    it('maps the key case-insensitively', () => {
        expect(resolveHotkey(press('V'), bindings)).toBe(approve);
        expect(resolveHotkey(press('?'), bindings)).toBe(help);
        expect(resolveHotkey(press('x'), bindings)).toBeNull();
    });

    it('ignores keys typed into text fields', () => {
        for (const tag of ['INPUT', 'TEXTAREA', 'SELECT']) {
            expect(
                resolveHotkey(press('v', { target: element(tag) }), bindings),
            ).toBeNull();
        }

        expect(
            resolveHotkey(
                press('v', { target: element('DIV', { editable: true }) }),
                bindings,
            ),
        ).toBeNull();
    });

    it('ignores a held key repeating', () => {
        expect(
            resolveHotkey(press('v', { repeat: true }), bindings),
        ).toBeNull();
    });

    it('ignores shortcuts combined with modifiers', () => {
        expect(
            resolveHotkey(press('v', { ctrlKey: true }), bindings),
        ).toBeNull();
        expect(
            resolveHotkey(press('v', { metaKey: true }), bindings),
        ).toBeNull();
        expect(
            resolveHotkey(press('v', { altKey: true }), bindings),
        ).toBeNull();
    });

    it('ignores keys while focus is inside a dialog', () => {
        expect(
            resolveHotkey(
                press('v', { target: element('BUTTON', { inDialog: true }) }),
                bindings,
            ),
        ).toBeNull();
    });

    it('accepts a target that is not an element', () => {
        expect(resolveHotkey(press('v', { target: null }), bindings)).toBe(
            approve,
        );
    });
});
