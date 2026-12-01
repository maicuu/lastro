import { StatusMark } from '@/components/status-mark';
import { categoryFill } from '@/lib/category-colors';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ActivityItem, CategoryProgress } from '@/types';

type Props = {
    activities: ActivityItem[];
    categories: CategoryProgress[];
    selectedId: number | null;
    onSelect: (id: number) => void;
    filter?: number | null;
    onClearFilter?: () => void;
    emptyMessage?: string;
};

export function ActivityList({
    activities,
    categories,
    selectedId,
    onSelect,
    filter = null,
    onClearFilter,
    emptyMessage = 'Nenhuma atividade ainda. Envie a primeira e acompanhe aqui.',
}: Props) {
    const byId = new Map(categories.map((c) => [c.id, c]));
    const filtered = filter === null ? undefined : byId.get(filter);
    const rows = activities
        .filter((a) => filter === null || a.categoryId === filter)
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

    return (
        <section
            id="activity-list"
            aria-labelledby="list-title"
            className="mt-12 scroll-mt-6"
        >
            <div className="flex items-baseline justify-between gap-4 border-b-2 border-ink pb-2">
                <h2
                    id="list-title"
                    className="text-xs font-semibold tracking-[0.14em] uppercase condensed"
                >
                    Atividades{filtered ? ` · ${filtered.name}` : ''}
                </h2>
                {filtered && onClearFilter && (
                    <button
                        type="button"
                        onClick={onClearFilter}
                        className="text-sm underline underline-offset-4"
                    >
                        Mostrar todas
                    </button>
                )}
            </div>
            {rows.length === 0 ? (
                <p className="py-6 text-sm text-ink-soft">
                    {filtered && activities.length > 0
                        ? `Nenhuma atividade em ${filtered.name} por enquanto.`
                        : emptyMessage}
                </p>
            ) : (
                <ul className="divide-y divide-rule">
                    {rows.map((a) => {
                        const category = byId.get(a.categoryId);

                        return (
                            <li key={a.id}>
                                <button
                                    type="button"
                                    onClick={() => onSelect(a.id)}
                                    aria-current={
                                        selectedId === a.id ? 'true' : undefined
                                    }
                                    className={cn(
                                        'grid w-full grid-cols-[12px_1fr_auto] items-center gap-x-3 gap-y-1 px-2 py-3 text-left hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink sm:grid-cols-[12px_1fr_80px_150px]',
                                        selectedId === a.id && 'bg-muted',
                                        // decisão não vista: contorno aceso
                                        // de 2 px, como na caixa
                                        a.unseen &&
                                            'shadow-[inset_0_0_0_2px_var(--ink)]',
                                    )}
                                >
                                    <span
                                        aria-hidden
                                        className="size-3"
                                        style={
                                            category
                                                ? categoryFill(category.color)
                                                : undefined
                                        }
                                    />
                                    <span className="min-w-0">
                                        <span
                                            className={cn(
                                                'block truncate font-medium',
                                                a.status === 'rejected' &&
                                                    'line-through decoration-1',
                                            )}
                                        >
                                            {a.title}
                                        </span>
                                        <span className="block text-xs text-ink-soft condensed">
                                            {category?.name} ·{' '}
                                            {formatDate(a.submittedAt)}
                                        </span>
                                    </span>
                                    <span className="text-right condensed tabular-nums sm:text-left">
                                        {a.hours} h
                                    </span>
                                    <span className="col-start-2 flex items-center gap-2 sm:col-start-auto">
                                        <StatusMark status={a.status} />
                                        {a.unseen && (
                                            <span className="bg-ink px-1 text-[11px] font-semibold tracking-wide text-paper uppercase condensed">
                                                Nova
                                            </span>
                                        )}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
