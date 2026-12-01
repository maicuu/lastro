import { router } from '@inertiajs/react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { ProofViewer } from '@/components/proof-viewer';
import { StatusMark } from '@/components/status-mark';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import { destroy } from '@/routes/student/activities';
import type { ActivityItem, CategoryProgress } from '@/types';

type Props = {
    activity: ActivityItem | null;
    category: CategoryProgress | undefined;
    canWithdraw?: boolean;
    /** texto do painel vazio */
    placeholder?: string;
};

export function ActivityPanel({
    activity,
    category,
    canWithdraw = false,
    placeholder = 'Selecione uma caixa no fluxograma ou uma linha da lista para ver a atividade e o comprovante.',
}: Props) {
    if (!activity) {
        return (
            <aside className="border border-dashed border-rule p-6 text-sm text-ink-soft">
                {placeholder}
            </aside>
        );
    }

    const withdraw = () => {
        router.delete(destroy.url(activity.id), { preserveScroll: true });
    };

    return (
        <aside
            aria-labelledby="activity-title"
            className="flex flex-col border-2 border-ink bg-paper"
        >
            <header className="space-y-2 border-b border-ink p-4">
                <StatusMark status={activity.status} />
                <h2
                    id="activity-title"
                    className="text-lg leading-snug font-semibold"
                >
                    {activity.title}
                </h2>
                <p className="text-sm text-ink-soft condensed tabular-nums">
                    {activity.hours} h · {category?.name} · enviada em{' '}
                    {formatDate(activity.submittedAt)}
                </p>
                {activity.status === 'rejected' && activity.rejectionReason && (
                    <p className="border-l-2 border-ink pl-3 text-sm">
                        <span className="font-semibold">
                            Motivo da rejeição:{' '}
                        </span>
                        {activity.rejectionReason}
                    </p>
                )}
            </header>
            <div className="h-80 bg-muted lg:h-[420px]">
                <ProofViewer proof={activity.proof} />
            </div>
            <footer className="flex items-center justify-between gap-3 p-4">
                <a
                    href={activity.proof.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm underline underline-offset-4"
                >
                    Abrir comprovante
                </a>
                {canWithdraw && activity.status === 'pending' && (
                    <ConfirmDialog
                        title="Retirar este envio?"
                        description={`“${activity.title}” sai da análise da coordenação e o comprovante é apagado. Não dá para desfazer.`}
                        confirmLabel="Retirar envio"
                        onConfirm={withdraw}
                    >
                        <Button variant="outline" size="sm">
                            Retirar envio
                        </Button>
                    </ConfirmDialog>
                )}
            </footer>
        </aside>
    );
}
