import type { CSSProperties } from 'react';
import { categoryFill, categoryTint } from '@/lib/category-colors';
import { boxTitleLines, type PlacedBox } from '@/lib/flowchart-layout';
import { cn } from '@/lib/utils';
import type { ActivityItem, CategoryColor } from '@/types';

/** duração do assentamento, em ms (a curva é cubic-bezier(0.16, 1, 0.3, 1)) */
export const SETTLE_MS = 250;

const CLAMP = [
    '',
    'line-clamp-1',
    'line-clamp-2',
    'line-clamp-3',
    'line-clamp-4',
];

type Props = {
    box: PlacedBox;
    activity: Pick<ActivityItem, 'title' | 'hours' | 'statusLabel' | 'unseen'>;
    color: CategoryColor;
    orientation: 'vertical' | 'horizontal';
    selected?: boolean;
    highlighted?: boolean;
    /**
     * Caixa em revisão: "ghost" flutua tracejada acima da vaga; "settled"
     * desce, enche de baixo para cima e recebe a hachura do excedente.
     */
    settle?: 'ghost' | 'settled';
    /** px acima da vaga (só na vertical) */
    lift?: number;
    onSelect?: () => void;
};

export function ActivityBox({
    box,
    activity,
    color,
    orientation,
    selected = false,
    highlighted = false,
    settle,
    lift = 0,
    onSelect,
}: Props) {
    const vertical = orientation === 'vertical';
    const label = `${activity.title}, ${activity.hours} horas, ${activity.statusLabel.toLowerCase()}`;
    const showText = vertical ? box.size >= 28 : box.size >= 72;
    // só linhas de título que cabem inteiras: nada aparece cortado ao meio
    const titleLines = boxTitleLines(box.size, orientation);
    const position = vertical
        ? {
              bottom: box.offset,
              height: Math.max(box.size, 2),
              left: 0,
              right: 0,
          }
        : { left: box.offset, width: Math.max(box.size, 2), top: 0, bottom: 0 };
    const solid = categoryFill(color);
    const tint = categoryTint(color);
    const settling = settle !== undefined;
    const settled = settle === 'settled';
    // no assentamento o fundo fica claro e a cor cheia sobe por cima dele
    const fill = settling || box.status !== 'approved' ? tint : solid;
    const ink = settled ? solid.color : fill.color;
    // o texto sobre a hachura leva um fundo opaco da cor que está por baixo:
    // as listras de tinta sob as letras derrubavam o contraste abaixo de 4,5:1.
    // Ele também sobe acima da linha do teto, que cruza a caixa nesse caso e
    // não deve riscar o título
    const backing = {
        className:
            'relative z-[1] -mx-0.5 self-start px-0.5 transition-[background-color] duration-[250ms] motion-reduce:transition-none',
        style: {
            backgroundColor: settled
                ? solid.backgroundColor
                : fill.backgroundColor,
        },
    };
    const hatch =
        box.overCapFrom === null
            ? null
            : vertical
              ? { top: 0, left: 0, right: 0, bottom: box.overCapFrom }
              : { top: 0, bottom: 0, right: 0, left: box.overCapFrom };
    // revela de baixo para cima (a cor a partir da base, a hachura a partir
    // da linha do teto)
    const wipe = (shown: boolean): CSSProperties => ({
        clipPath: shown ? 'inset(0 0 0 0)' : 'inset(100% 0 0 0)',
    });
    const wipeClass =
        'transition-[clip-path] duration-[250ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none';

    return (
        <button
            type="button"
            onClick={onSelect}
            disabled={!onSelect}
            aria-label={label}
            aria-pressed={onSelect ? selected : undefined}
            title={label}
            className={cn(
                'absolute overflow-hidden text-left',
                'transition-[bottom,left,height,width,background-color,color,transform] duration-[250ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none',
                'focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                // em assentamento os fios são desenhados por dentro (abaixo)
                !settling &&
                    (box.status === 'approved'
                        ? 'border border-ink/70'
                        : 'border border-dashed border-ink'),
                // flutuando, fica à frente da linha do teto
                vertical && lift > 0 && 'z-[1]',
                // selecionada: moldura por dentro da caixa; o anel por fora,
                // com respiro de papel, fica só para a decisão não vista
                selected && 'z-10 outline-2 -outline-offset-4 outline-ink',
                (activity.unseen || highlighted) &&
                    'shadow-[0_0_0_2px_var(--paper),0_0_0_4px_var(--ink)]',
            )}
            style={{
                ...position,
                backgroundColor: fill.backgroundColor,
                color: ink,
                transform:
                    vertical && lift > 0 ? `translateY(-${lift}px)` : undefined,
            }}
        >
            {settling && (
                <>
                    <span
                        aria-hidden
                        className={cn(
                            'absolute inset-0 border border-ink/70',
                            wipeClass,
                        )}
                        style={{
                            backgroundColor: solid.backgroundColor,
                            ...wipe(settled),
                        }}
                    />
                    <span
                        aria-hidden
                        className="absolute inset-0 border border-dashed border-ink transition-opacity duration-[250ms] motion-reduce:transition-none"
                        style={{ opacity: settled ? 0 : 1 }}
                    />
                </>
            )}
            {hatch && (
                <span
                    aria-hidden
                    className={cn(
                        'absolute hatch',
                        // a hachura do excedente entra logo depois da cor
                        settling && [wipeClass, 'motion-safe:delay-[120ms]'],
                    )}
                    style={{ ...hatch, ...(settling ? wipe(settled) : null) }}
                />
            )}
            {showText && (
                <span
                    className={cn(
                        'relative flex h-full flex-col gap-0.5 text-xs leading-tight',
                        vertical ? 'p-1.5' : 'px-1.5 py-1',
                    )}
                >
                    {titleLines > 0 && (
                        <span
                            className={cn(
                                'font-medium',
                                CLAMP[titleLines],
                                hatch && backing.className,
                            )}
                            style={hatch ? backing.style : undefined}
                        >
                            {activity.title}
                        </span>
                    )}
                    <span
                        className={cn(
                            'mt-auto condensed tabular-nums',
                            hatch && backing.className,
                        )}
                        style={hatch ? backing.style : undefined}
                    >
                        {activity.hours} h
                    </span>
                </span>
            )}
        </button>
    );
}
