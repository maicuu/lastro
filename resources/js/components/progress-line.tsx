import { categoryFill } from '@/lib/category-colors';
import { cn } from '@/lib/utils';
import type { StudentProgress } from '@/types';

export function ProgressLine({
    progress,
    className,
}: {
    progress: StudentProgress;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'flex h-2 w-full overflow-hidden bg-muted',
                className,
            )}
            role="img"
            aria-label={`${progress.counted} de ${progress.required} horas (${progress.percent}%)`}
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
    );
}
