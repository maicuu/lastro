import { describe, expect, it } from 'vitest';
import type { ActivityItem } from '@/types';
import { defaultActivity } from './default-activity';

function item(
    id: number,
    submittedAt: string,
    over: Partial<ActivityItem> = {},
): ActivityItem {
    return {
        id,
        title: `Atividade ${id}`,
        hours: 10,
        status: 'approved',
        statusLabel: 'Validada',
        categoryId: 1,
        rejectionReason: null,
        unseen: false,
        submittedAt,
        reviewedAt: null,
        proof: {
            url: '/x',
            name: 'x.pdf',
            mime: 'application/pdf',
            isImage: false,
        },
        ...over,
    };
}

describe('defaultActivity', () => {
    it('opens on the most recent decision the student has not seen yet', () => {
        const activities = [
            item(1, '2026-11-29T10:00:00-03:00', { status: 'pending' }),
            item(2, '2026-10-01T10:00:00-03:00', {
                status: 'rejected',
                unseen: true,
                reviewedAt: '2026-10-04T10:00:00-03:00',
            }),
            item(3, '2026-09-01T10:00:00-03:00', {
                unseen: true,
                reviewedAt: '2026-11-20T10:00:00-03:00',
            }),
        ];

        expect(defaultActivity(activities)?.id).toBe(3);
    });

    it('falls back to the most recent submission when every decision was seen', () => {
        const activities = [
            item(1, '2026-09-01T10:00:00-03:00'),
            item(2, '2026-11-29T10:00:00-03:00', { status: 'pending' }),
        ];

        expect(defaultActivity(activities)?.id).toBe(2);
    });

    it('is empty without activities', () => {
        expect(defaultActivity([])).toBeNull();
    });
});
