import type { ActivityItem } from '@/types';

const newest = (a: string | null, b: string | null) =>
    (b ?? '').localeCompare(a ?? '');

/**
 * A atividade que o painel mostra quando nada foi escolhido: a decisão mais
 * recente que o aluno ainda não viu; sem nenhuma, o envio mais recente.
 * Mostrar não marca como vista: isso só acontece quando o aluno a abre.
 */
export function defaultActivity(
    activities: ActivityItem[],
): ActivityItem | null {
    const unseen = activities
        .filter((a) => a.unseen)
        .sort((a, b) => newest(a.reviewedAt, b.reviewedAt));

    if (unseen.length > 0) {
        return unseen[0];
    }

    return (
        [...activities].sort((a, b) =>
            newest(a.submittedAt, b.submittedAt),
        )[0] ?? null
    );
}
