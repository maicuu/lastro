import { cn } from '@/lib/utils';
import type { ActivityItem } from '@/types';

export function ProofViewer({
    proof,
    className,
}: {
    proof: ActivityItem['proof'];
    className?: string;
}) {
    if (proof.isImage) {
        return (
            <img
                src={proof.url}
                alt={`Comprovante: ${proof.name}`}
                className={cn('h-full w-full object-contain', className)}
            />
        );
    }

    return (
        <iframe
            src={`${proof.url}#view=FitH`}
            title={`Comprovante: ${proof.name}`}
            className={cn('h-full w-full border-0', className)}
        />
    );
}
