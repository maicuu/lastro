import type { ReactNode } from 'react';
import { categoryFill } from '@/lib/category-colors';
import type { StudentProgress } from '@/types';

export function ProgressStrip({
    progress,
    action,
}: {
    progress: StudentProgress;
    action?: ReactNode;
}) {
    return (
        <section
            aria-labelledby="totals-title"
            className="border-b-2 border-ink pb-5"
        >
            <h2 id="totals-title" className="sr-only">
                Total integralizado
            </h2>
            <div className="flex flex-wrap items-end justify-between gap-6">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-7xl leading-none font-semibold condensed tabular-nums">
                        {progress.counted} h
                    </span>
                    <span className="text-ink-soft">
                        integralizadas de{' '}
                        <strong className="text-ink tabular-nums">
                            {progress.required} h
                        </strong>
                        {progress.completed ? (
                            ' · carga concluída'
                        ) : (
                            <>
                                {' '}
                                · faltam{' '}
                                <strong className="text-ink tabular-nums">
                                    {progress.remaining} h
                                </strong>
                            </>
                        )}
                    </span>
                </p>
                {action}
            </div>
            <div
                className="mt-4 flex h-2 w-full overflow-hidden bg-muted"
                role="img"
                aria-label={`${progress.percent}% da carga exigida`}
            >
                {progress.categories
                    .filter((c) => c.counted > 0)
                    .map((c) => (
                        <span
                            key={c.id}
                            className="h-full border-r border-paper last:border-r-0"
                            style={{
                                width: `${Math.min(100, (c.counted / progress.required) * 100)}%`,
                                ...categoryFill(c.color),
                            }}
                        />
                    ))}
            </div>
        </section>
    );
}
