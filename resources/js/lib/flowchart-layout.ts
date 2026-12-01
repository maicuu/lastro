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

/** tolerância, em horas, ao comparar uma pilha com o teto */
const HOURS_EPSILON = 1e-9;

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
    const capHours = category.maxHours;
    const capAt = capHours === null ? null : capHours * pxPerHour;
    // o acúmulo e a comparação com o teto são feitos em horas: somar produtos
    // fracionários em px deixa resíduos de ~1e-14 que acusavam excesso falso
    let usedHours = 0;

    const boxes = ordered.map((activity): PlacedBox => {
        const startHours = usedHours;
        usedHours += activity.hours;
        const overCapFrom =
            capHours !== null && usedHours - capHours > HOURS_EPSILON
                ? Math.max(0, capHours - startHours) * pxPerHour
                : null;

        return {
            id: activity.id,
            status: activity.status,
            offset: startHours * pxPerHour,
            size: activity.hours * pxPerHour,
            overCapFrom,
        };
    });

    return {
        categoryId: category.id,
        capAt,
        boxes,
        stack: usedHours * pxPerHour,
    };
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

/**
 * Linhas de título (12 px, entrelinha de 15 px) que cabem inteiras numa caixa
 * acima da linha das horas: 12 px de respiro, 15 px das horas e 6 px de fios e
 * folga. No máximo 4; nas faixas horizontais do celular, sempre uma.
 */
export function boxTitleLines(
    size: number,
    orientation: 'vertical' | 'horizontal',
): number {
    if (orientation === 'horizontal') {
        return 1;
    }

    return Math.min(4, Math.max(0, Math.floor((size - 12 - 15 - 6) / 15)));
}
