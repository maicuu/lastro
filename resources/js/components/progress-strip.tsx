import type { ReactNode } from 'react';
import { ProgressLine } from '@/components/progress-line';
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
            <ProgressLine progress={progress} className="mt-4" />
        </section>
    );
}
