import { describe, expect, it } from 'vitest';
import type { ActivityItem } from '@/types';
import { placeColumn, toChartCategories } from './flowchart-layout';
import { impactPreview } from './impact';
import { reviewColumn } from './review-column';

function item(
    id: number,
    hours: number,
    status: ActivityItem['status'],
    unseen = false,
): ActivityItem {
    return {
        id,
        title: `Atividade ${id}`,
        hours,
        status,
        statusLabel: status,
        categoryId: 1,
        rejectionReason: null,
        unseen,
        submittedAt: '2026-11-01T10:00:00-03:00',
        reviewedAt: null,
        proof: { url: '/x', name: 'x.png', mime: 'image/png', isImage: true },
    };
}

const category = {
    id: 1,
    name: 'Extensão',
    color: 'magenta' as const,
    maxHours: 40,
};

// 32 h validadas (folga de 8 h) e três pendentes em ordem de envio
const activities = [
    item(1, 20, 'approved'),
    item(2, 12, 'approved', true),
    item(3, 12, 'pending'),
    item(4, 4, 'pending'),
    item(5, 6, 'pending'),
];

function place(list: ActivityItem[]) {
    return placeColumn(toChartCategories([category], list)[0], 1);
}

function hatchedHours(list: ActivityItem[], id: number): number {
    const box = place(list).boxes.find((b) => b.id === id)!;

    return box.overCapFrom === null ? 0 : box.size - box.overCapFrom;
}

describe('reviewColumn', () => {
    it('puts the activity under review right after the approved ones', () => {
        expect(reviewColumn(activities, 4, false).map((a) => a.id)).toEqual([
            1, 2, 4, 3, 5,
        ]);
    });

    it('hatches the reviewed box by exactly what validating would exceed', () => {
        for (const reviewed of [3, 4, 5]) {
            const hours = activities.find((a) => a.id === reviewed)!.hours;
            const { wouldExceed } = impactPreview(
                { remainingCapacity: 8 },
                hours,
            );

            expect(
                hatchedHours(
                    reviewColumn(activities, reviewed, false),
                    reviewed,
                ),
            ).toBe(wouldExceed);
        }
    });

    it('settles in place as the last approved box', () => {
        const before = place(reviewColumn(activities, 4, false));
        const after = place(reviewColumn(activities, 4, true));
        const boxBefore = before.boxes.find((b) => b.id === 4)!;
        const boxAfter = after.boxes.find((b) => b.id === 4)!;

        expect(boxBefore.status).toBe('pending');
        expect(boxAfter.status).toBe('approved');
        expect(boxAfter.offset).toBe(boxBefore.offset);
        expect(boxAfter.size).toBe(boxBefore.size);
    });

    it('keeps an already decided activity where it sits in the student column', () => {
        const decided = reviewColumn(activities, 1, false);

        expect(decided.map((a) => a.id)).toEqual([1, 2, 3, 4, 5]);
        expect(place(decided).boxes.map((b) => b.id)).toEqual(
            place(activities).boxes.map((b) => b.id),
        );
    });

    it('lights only the box under review', () => {
        expect(reviewColumn(activities, 4, false).every((a) => !a.unseen)).toBe(
            true,
        );
    });
});
