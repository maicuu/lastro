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
    // as listras de tinta sob as letras derrubavam o contraste abaixo de 4,5:1
    const backing = {
        className: '-mx-0.5 self-start px-0.5',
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
                selected && 'z-10 outline-2 outline-offset-2 outline-ink',
                (activity.unseen || highlighted) &&
                    'shadow-[0_0_0_2px_var(--paper),0_0_0_4px_var(--ink)]',
            )}
            style={{ ...position, ...fill }}
        >
            {hatch && (
                <span aria-hidden className="absolute hatch" style={hatch} />
            )}
            {showText && (
                <span className="relative flex h-full flex-col justify-between gap-1 p-1.5 text-xs leading-tight">
                    <span
                        className={cn(
                            'line-clamp-2 font-medium',
                            hatch && backing.className,
                        )}
                        style={hatch ? backing.style : undefined}
                    >
                        {activity.title}
                    </span>
                    <span
                        className={cn(
                            'condensed tabular-nums',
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
