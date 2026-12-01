import { categoryFill, categoryTint } from '@/lib/category-colors';
import type { PlacedBox } from '@/lib/flowchart-layout';
import { cn } from '@/lib/utils';
import type { ActivityItem, CategoryColor } from '@/types';

type Props = {
    box: PlacedBox;
    activity: Pick<ActivityItem, 'title' | 'hours' | 'statusLabel' | 'unseen'>;
    color: CategoryColor;
    orientation: 'vertical' | 'horizontal';
    selected?: boolean;
    highlighted?: boolean;
    onSelect?: () => void;
};

export function ActivityBox({
    box,
    activity,
    color,
    orientation,
    selected = false,
    highlighted = false,
    onSelect,
}: Props) {
    const vertical = orientation === 'vertical';
    const label = `${activity.title}, ${activity.hours} horas, ${activity.statusLabel.toLowerCase()}`;
    const showText = vertical ? box.size >= 28 : box.size >= 72;
    // linhas de título que cabem inteiras sobre a linha das horas (12 px com
    // entrelinha de 15 px, respiro de 6 px e fio de 1 px): o que não cabe
    // inteiro some, em vez de aparecer cortado ao meio
    const titleLines = vertical
        ? box.size >= 61
            ? 2
            : box.size >= 46
              ? 1
              : 0
        : 1;
    const position = vertical
        ? {
              bottom: box.offset,
              height: Math.max(box.size, 2),
              left: 0,
              right: 0,
          }
        : { left: box.offset, width: Math.max(box.size, 2), top: 0, bottom: 0 };
    const fill =
        box.status === 'approved' ? categoryFill(color) : categoryTint(color);
    // o texto sobre a hachura leva um fundo opaco da própria cor da caixa:
    // as listras de tinta sob as letras derrubavam o contraste abaixo de 4,5:1.
    // Ele também sobe acima da linha do teto, que cruza a caixa nesse caso e
    // não deve riscar o título
    const backing = {
        className: 'relative z-[1] -mx-0.5 self-start px-0.5',
        style: { backgroundColor: fill.backgroundColor },
    };
    const hatch =
        box.overCapFrom === null
            ? null
            : vertical
              ? { top: 0, left: 0, right: 0, bottom: box.overCapFrom }
              : { top: 0, bottom: 0, right: 0, left: box.overCapFrom };

    return (
        <button
            type="button"
            onClick={onSelect}
            disabled={!onSelect}
            aria-label={label}
            aria-pressed={onSelect ? selected : undefined}
            title={label}
            className={cn(
                'absolute overflow-hidden border text-left',
                'transition-[bottom,left,height,width,background-color] duration-[250ms] ease-out motion-reduce:transition-none',
                'focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                box.status === 'approved'
                    ? 'border-ink/70'
                    : 'border-dashed border-ink',
                // selecionada: moldura por dentro da caixa; o anel por fora,
                // com respiro de papel, fica só para a decisão não vista
                selected && 'z-10 outline-2 -outline-offset-4 outline-ink',
                (activity.unseen || highlighted) &&
                    'shadow-[0_0_0_2px_var(--paper),0_0_0_4px_var(--ink)]',
            )}
            style={{ ...position, ...fill }}
        >
            {hatch && (
                <span aria-hidden className="absolute hatch" style={hatch} />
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
                                titleLines === 2
                                    ? 'line-clamp-2'
                                    : 'line-clamp-1',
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
