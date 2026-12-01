import { cn } from '@/lib/utils';
import type { ActivityStatus } from '@/types';

export const STATUS_LABEL: Record<ActivityStatus, string> = {
    pending: 'Em análise',
    approved: 'Validada',
    rejected: 'Rejeitada',
};

export function StatusMark({
    status,
    className,
}: {
    status: ActivityStatus;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase condensed',
                className,
            )}
        >
            <span
                aria-hidden
                className={cn('relative inline-block size-3 shrink-0', {
                    'bg-ink': status === 'approved',
                    'border border-dashed border-ink': status === 'pending',
                    // quadrado vazado riscado na horizontal, passando das
                    // bordas, como o título riscado (a diagonal é da hachura)
                    'border border-ink after:absolute after:top-1/2 after:-left-[3px] after:h-px after:w-[calc(100%+6px)] after:-translate-y-1/2 after:bg-ink':
                        status === 'rejected',
                })}
            />
            {STATUS_LABEL[status]}
        </span>
    );
}
