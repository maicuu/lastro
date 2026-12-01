import { STATUS_LABEL } from '@/components/status-mark';
import type { ActivityItem, StudentProgress } from '@/types';

const proof = {
    url: '#',
    name: 'exemplo.pdf',
    mime: 'application/pdf',
    isImage: false,
};

function item(
    id: number,
    categoryId: number,
    title: string,
    hours: number,
    status: ActivityItem['status'],
): ActivityItem {
    return {
        id,
        categoryId,
        title,
        hours,
        status,
        statusLabel: STATUS_LABEL[status],
        rejectionReason: null,
        unseen: false,
        submittedAt: '2026-03-02T10:00:00-03:00',
        reviewedAt: null,
        proof,
    };
}

export const specimenActivities: ActivityItem[] = [
    item(1, 1, 'Monitoria de Algoritmos', 40, 'approved'),
    item(2, 1, 'Curso de Git', 12, 'approved'),
    item(3, 2, 'Iniciação científica', 30, 'approved'),
    item(4, 3, 'Oficina em escola pública', 40, 'approved'),
    item(5, 3, 'Mutirão de inclusão digital', 32, 'approved'),
    item(6, 4, 'Hackathon', 16, 'pending'),
];

export const specimenProgress: StudentProgress = {
    required: 200,
    counted: 142,
    remaining: 58,
    percent: 71,
    completed: false,
    categories: [
        {
            id: 1,
            name: 'Ensino',
            description: null,
            color: 'cyan',
            maxHours: 80,
            approved: 52,
            pending: 0,
            counted: 52,
            excess: 0,
            remainingCapacity: 28,
        },
        {
            id: 2,
            name: 'Pesquisa',
            description: null,
            color: 'yellow',
            maxHours: 60,
            approved: 30,
            pending: 0,
            counted: 30,
            excess: 0,
            remainingCapacity: 30,
        },
        {
            id: 3,
            name: 'Extensão',
            description: null,
            color: 'magenta',
            maxHours: 60,
            approved: 72,
            pending: 0,
            counted: 60,
            excess: 12,
            remainingCapacity: 0,
        },
        {
            id: 4,
            name: 'Cultura',
            description: null,
            color: 'green',
            maxHours: 40,
            approved: 0,
            pending: 16,
            counted: 0,
            excess: 0,
            remainingCapacity: 40,
        },
    ],
};
