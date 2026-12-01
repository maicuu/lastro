import { ActivityBox } from '@/components/flowchart/activity-box';
import { categoryFill } from '@/lib/category-colors';
import type { PlacedColumn } from '@/lib/flowchart-layout';
import { cn } from '@/lib/utils';
import type { ActivityItem, CategoryProgress } from '@/types';

/** px que o rótulo vertical "teto" ocupa acima da linha */
const CAP_LABEL_ROOM = 36;
/** px que a caixa em revisão flutua acima da vaga antes de assentar */
const GHOST_LIFT = 12;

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
    /** esta categoria é o filtro atual da lista de atividades */
    filtering?: boolean;
    /** caixa em revisão, desenhada flutuando acima da vaga */
    settleId?: number | null;
    /** a caixa em revisão já desceu e encheu */
    settled?: boolean;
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
    filtering = false,
    settleId = null,
    settled = false,
}: Props) {
    const vertical = orientation === 'vertical';
    const ghost =
        settleId === null
            ? null
            : (column.boxes.find((box) => box.id === settleId) ?? null);
    // a caixa em revisão e as que estão acima dela sobem juntas: a vaga
    // aparece como um vão logo acima das validadas
    const liftOf = (offset: number) =>
        ghost && !settled && offset >= ghost.offset ? GHOST_LIFT : 0;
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
                aria-pressed={onSelectCategory ? filtering : undefined}
                aria-controls={onSelectCategory ? 'activity-list' : undefined}
                title={
                    onSelectCategory
                        ? filtering
                            ? 'Mostrar todas as atividades na lista'
                            : `Mostrar só ${category.name} na lista`
                        : undefined
                }
                className={cn(
                    'flex items-center gap-1.5 text-left text-sm font-semibold underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink enabled:hover:underline',
                    filtering && 'underline decoration-2',
                )}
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
                            settle={
                                box.id === settleId
                                    ? settled
                                        ? 'settled'
                                        : 'ghost'
                                    : undefined
                            }
                            lift={liftOf(box.offset)}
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
                                    ? 'right-0.5 rotate-180 [writing-mode:vertical-rl]'
                                    : 'top-full right-1 bg-paper px-1',
                                // teto no alto da coluna: o rótulo desce para
                                // baixo da linha e não invade o que vem acima
                                vertical &&
                                    (column.capAt > extent - CAP_LABEL_ROOM
                                        ? 'top-1'
                                        : 'bottom-1'),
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
