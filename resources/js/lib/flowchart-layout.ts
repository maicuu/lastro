import type { ActivityStatus, CategoryColor } from '@/types';

export type ChartActivity = {
    id: number;
    hours: number;
    status: 'approved' | 'pending';
};

export type ChartCategory = {
    id: number;
    name: string;
    color: CategoryColor;
    maxHours: number | null;
    activities: ChartActivity[];
};

export type PlacedBox = {
    id: number;
    status: 'approved' | 'pending';
    /** distância, em px, da base da coluna até a base da caixa */
    offset: number;
    size: number;
    /** px a partir da base da caixa onde começa a parte acima do teto; null se não houver */
    overCapFrom: number | null;
};

export type PlacedColumn = {
    categoryId: number;
    capAt: number | null;
    boxes: PlacedBox[];
    stack: number;
};

export const SCALE_FLOOR_HOURS = 40;

function stackHours(category: ChartCategory): number {
    return category.activities.reduce(
        (sum, activity) => sum + activity.hours,
        0,
    );
}

export function scaleMax(categories: ChartCategory[]): number {
    return Math.max(
        SCALE_FLOOR_HOURS,
        ...categories.map((c) => Math.max(c.maxHours ?? 0, stackHours(c))),
    );
}

export function placeColumn(
    category: ChartCategory,
    pxPerHour: number,
): PlacedColumn {
    const ordered = [
        ...category.activities.filter((a) => a.status === 'approved'),
        ...category.activities.filter((a) => a.status === 'pending'),
    ];
    const capAt =
        category.maxHours === null ? null : category.maxHours * pxPerHour;
    let cursor = 0;

    const boxes = ordered.map((activity): PlacedBox => {
        const size = activity.hours * pxPerHour;
        const offset = cursor;
        cursor += size;
        const overCapFrom =
            capAt !== null && offset + size > capAt
                ? Math.max(0, capAt - offset)
                : null;

        return {
            id: activity.id,
            status: activity.status,
            offset,
            size,
            overCapFrom,
        };
    });

    return { categoryId: category.id, capAt, boxes, stack: cursor };
}

export function layoutChart(categories: ChartCategory[], extent: number) {
    const max = scaleMax(categories);
    const pxPerHour = extent / max;

    return {
        max,
        pxPerHour,
        columns: categories.map((category) => placeColumn(category, pxPerHour)),
    };
}

export function toChartCategories(
    categories: {
        id: number;
        name: string;
        color: CategoryColor;
        maxHours: number | null;
    }[],
    activities: {
        id: number;
        hours: number;
        status: ActivityStatus;
        categoryId: number;
    }[],
): ChartCategory[] {
    return categories.map((category) => ({
        id: category.id,
        name: category.name,
        color: category.color,
        maxHours: category.maxHours,
        activities: activities
            .filter(
                (a) => a.categoryId === category.id && a.status !== 'rejected',
            )
            .map((a) => ({
                id: a.id,
                hours: a.hours,
                status: a.status === 'approved' ? 'approved' : 'pending',
            })),
    }));
}
