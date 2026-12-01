import type { CSSProperties } from 'react';
import type { CategoryColor } from '@/types';

export function categoryFill(color: CategoryColor): CSSProperties {
    return {
        backgroundColor: `var(--cat-${color})`,
        color: `var(--cat-${color}-ink)`,
    };
}

export function categoryTint(color: CategoryColor): CSSProperties {
    return {
        backgroundColor: `color-mix(in srgb, var(--cat-${color}) 14%, var(--paper))`,
        color: 'var(--ink)',
    };
}
