import { useEffect, useRef } from 'react';

type Bindings = Record<string, () => void>;

export type HotkeyEvent = Pick<
    KeyboardEvent,
    'key' | 'repeat' | 'metaKey' | 'ctrlKey' | 'altKey'
> & { target: EventTarget | null };

const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'];

function isGuardedTarget(target: EventTarget | null): boolean {
    if (!target || !('tagName' in target)) {
        return false;
    }

    const element = target as HTMLElement;

    return (
        TYPING_TAGS.includes(element.tagName) ||
        element.isContentEditable ||
        element.closest('[role="dialog"]') !== null
    );
}

/**
 * Devolve o atalho da tecla, ou null quando ela não deve agir: com
 * modificadores, em repetição (tecla segurada), ao digitar num campo ou com o
 * foco dentro de um diálogo.
 */
export function resolveHotkey(
    event: HotkeyEvent,
    bindings: Bindings,
): (() => void) | null {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return null;
    }

    if (isGuardedTarget(event.target)) {
        return null;
    }

    return bindings[event.key.toLowerCase()] ?? null;
}

export function useHotkeys(bindings: Bindings): void {
    const latest = useRef(bindings);

    useEffect(() => {
        latest.current = bindings;
    });

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const handler = resolveHotkey(event, latest.current);

            if (handler) {
                event.preventDefault();
                handler();
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);
}
