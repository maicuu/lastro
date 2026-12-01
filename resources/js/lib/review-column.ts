import type { ActivityItem } from '@/types';

/**
 * Atividades da mini-coluna da revisão, na ordem validadas → em revisão →
 * outras pendentes. Assim a hachura da caixa em revisão é o que ficaria acima
 * do teto se ela fosse validada (como no impacto), e ao assentar ela vira a
 * última validada sem sair do lugar. Só a caixa em revisão fica acesa.
 */
export function reviewColumn(
    activities: ActivityItem[],
    reviewedId: number,
    settling: boolean,
): ActivityItem[] {
    const marked = activities.map((activity) => ({
        ...activity,
        unseen: false,
        status:
            activity.id === reviewedId && settling
                ? ('approved' as const)
                : activity.status,
    }));
    const reviewed = marked.filter((a) => a.id === reviewedId);
    const others = marked.filter((a) => a.id !== reviewedId);

    return [
        ...others.filter((a) => a.status === 'approved'),
        ...reviewed,
        ...others.filter((a) => a.status !== 'approved'),
    ];
}
