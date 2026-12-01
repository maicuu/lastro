import { ActivityBox } from '@/components/flowchart/activity-box';
import { categoryFill } from '@/lib/category-colors';
import type { PlacedColumn } from '@/lib/flowchart-layout';
import { cn } from '@/lib/utils';
import type { ActivityItem, CategoryProgress } from '@/types';

type Props = {
    category: CategoryProgress;
    column: PlacedColumn;
    extent: number;
    orientation: 'vertical' | 'horizontal';
    activities: Map<
        number,
        Pick<ActivityItem, 'title' | 'hours' | 'statusLabel' | 'unseen'>
    >;
    selectedId?: number | null;
    highlightedId?: number | null;
    onSelect?: (id: number) => void;
    onSelectCategory?: (id: number) => void;
};

export function CategoryColumn({
    category,
    column,
    extent,
    orientation,
    activities,
    selectedId = null,
    highlightedId = null,
    onSelect,
    onSelectCategory,
}: Props) {
    const vertical = orientation === 'vertical';
    const summary = [
        `${category.counted} h contam`,
        category.excess > 0 ? `${category.excess} h acima do teto` : null,
        category.pending > 0 ? `${category.pending} h em análise` : null,
    ]
        .filter(Boolean)
        .join(' · ');

    const caption = (
        <figcaption className={cn('space-y-0.5', vertical ? 'mt-3' : 'mb-2')}>
            <button
                type="button"
                onClick={() => onSelectCategory?.(category.id)}
                disabled={!onSelectCategory}
                className="flex items-center gap-1.5 text-left text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink enabled:hover:underline"
            >
                <span
                    aria-hidden
                    className="size-2.5 shrink-0"
                    style={categoryFill(category.color)}
                />
                {category.name}
            </button>
            <span className="block text-xs text-ink-soft condensed tabular-nums">
                {category.maxHours === null
                    ? 'sem teto'
                    : `teto ${category.maxHours} h`}{' '}
                · {summary}
            </span>
        </figcaption>
    );

    return (
        <figure className="flex min-w-0 flex-col">
            {!vertical && caption}
            <div
                className={cn(
                    'relative',
                    vertical
                        ? 'mr-3.5 border-b-2 border-ink'
                        : 'h-11 border-l-2 border-ink',
                )}
                style={vertical ? { height: extent } : { width: '100%' }}
            >
                {column.boxes.map((box) => {
                    const activity = activities.get(box.id);

                    return activity ? (
                        <ActivityBox
                            key={box.id}
                            box={box}
                            activity={activity}
                            color={category.color}
                            orientation={orientation}
                            selected={selectedId === box.id}
                            highlighted={highlightedId === box.id}
                            onSelect={
                                onSelect ? () => onSelect(box.id) : undefined
                            }
                        />
                    ) : null;
                })}
                {column.capAt !== null && (
                    <div
                        aria-hidden
                        className={cn(
                            'pointer-events-none absolute border-ink',
                            vertical
                                ? '-right-3.5 -left-1.5 border-t-2'
                                : '-inset-y-1.5 border-l-2',
                        )}
                        style={
                            vertical
                                ? { bottom: column.capAt }
                                : { left: column.capAt }
                        }
                    >
                        <span
                            className={cn(
                                'absolute text-[11px] leading-none font-semibold tracking-wide uppercase condensed',
                                vertical
                                    ? 'right-0.5 bottom-1 rotate-180 [writing-mode:vertical-rl]'
                                    : 'top-full right-1 bg-paper px-1',
                            )}
                        >
                            teto
                        </span>
                    </div>
                )}
            </div>
            {vertical && caption}
        </figure>
    );
}
