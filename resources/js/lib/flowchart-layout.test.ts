import { describe, expect, it } from 'vitest';
import {
    boxTitleLines,
    layoutChart,
    placeColumn,
    scaleMax,
    toChartCategories,
    type ChartCategory,
} from './flowchart-layout';

const cat = (over: Partial<ChartCategory> = {}): ChartCategory => ({
    id: 1,
    name: 'Extensão',
    color: 'green',
    maxHours: 60,
    activities: [],
    ...over,
});

describe('scaleMax', () => {
    it('uses the 40 h floor for empty courses', () => {
        expect(scaleMax([cat({ maxHours: null })])).toBe(40);
    });

    it('uses the largest cap or stack', () => {
        expect(
            scaleMax([
                cat({ maxHours: 60 }),
                cat({
                    id: 2,
                    maxHours: 20,
                    activities: [{ id: 9, hours: 90, status: 'approved' }],
                }),
            ]),
        ).toBe(90);
    });
});

describe('placeColumn', () => {
    it('stacks approved before pending and puts the cap at its exact height', () => {
        const column = placeColumn(
            cat({
                activities: [
                    { id: 1, hours: 10, status: 'pending' },
                    { id: 2, hours: 30, status: 'approved' },
                ],
            }),
            2,
        );

        expect(column.capAt).toBe(120);
        expect(column.boxes.map((b) => [b.id, b.offset, b.size])).toEqual([
            [2, 0, 60],
            [1, 60, 20],
        ]);
    });

    it('marks only the part above the cap', () => {
        const column = placeColumn(
            cat({
                activities: [
                    { id: 1, hours: 50, status: 'approved' },
                    { id: 2, hours: 20, status: 'approved' },
                ],
            }),
            1,
        );

        expect(column.boxes[0].overCapFrom).toBeNull();
        expect(column.boxes[1].overCapFrom).toBe(10);
    });

    it('does not mark boxes that close the cap exactly, even with a fractional scale', () => {
        const column = placeColumn(
            cat({
                maxHours: 20,
                activities: [
                    { id: 1, hours: 5, status: 'approved' },
                    { id: 2, hours: 14, status: 'approved' },
                    { id: 3, hours: 1, status: 'approved' },
                ],
            }),
            560 / 60,
        );

        expect(column.boxes.map((b) => b.overCapFrom)).toEqual([
            null,
            null,
            null,
        ]);
    });

    it('never reports an excess for any three boxes that sum exactly to the cap', () => {
        const cap = 30;
        const wrong: string[] = [];

        for (const pxPerHour of [560 / 60, 560 / 102, 7 / 3, 0.1 + 0.2]) {
            for (let a = 1; a < cap - 1; a++) {
                for (let b = 1; a + b < cap; b++) {
                    const column = placeColumn(
                        cat({
                            maxHours: cap,
                            activities: [
                                { id: 1, hours: a, status: 'approved' },
                                { id: 2, hours: b, status: 'approved' },
                                {
                                    id: 3,
                                    hours: cap - a - b,
                                    status: 'approved',
                                },
                            ],
                        }),
                        pxPerHour,
                    );

                    if (column.boxes.some((box) => box.overCapFrom !== null)) {
                        wrong.push(`${pxPerHour}: ${a}+${b}+${cap - a - b}`);
                    }
                }
            }
        }

        expect(wrong).toEqual([]);
    });

    it('splits a box that crosses a cap on a fractional scale at the exact hour', () => {
        const column = placeColumn(
            cat({
                maxHours: 20,
                activities: [
                    { id: 1, hours: 5, status: 'approved' },
                    { id: 2, hours: 14, status: 'approved' },
                    { id: 3, hours: 3, status: 'approved' },
                ],
            }),
            560 / 60,
        );

        expect(column.boxes[1].overCapFrom).toBeNull();
        expect(column.boxes[2].overCapFrom).toBeCloseTo((560 / 60) * 1, 9);
    });

    it('draws no cap for uncapped categories', () => {
        expect(placeColumn(cat({ maxHours: null }), 1).capAt).toBeNull();
    });

    it('marks a box that starts above the cap as over the cap from its base', () => {
        const column = placeColumn(
            cat({
                maxHours: 10,
                activities: [
                    { id: 1, hours: 10, status: 'approved' },
                    { id: 2, hours: 5, status: 'approved' },
                ],
            }),
            1,
        );

        expect(column.boxes[0].overCapFrom).toBeNull();
        expect(column.boxes[1].overCapFrom).toBe(0);
        expect(column.stack).toBe(15);
    });
});

describe('layoutChart', () => {
    it('shares one scale across columns', () => {
        const layout = layoutChart(
            [cat({ maxHours: 80 }), cat({ id: 2, maxHours: 40 })],
            400,
        );

        expect(layout.pxPerHour).toBe(5);
        expect(layout.columns[1].capAt).toBe(200);
    });

    it('grows the scale to fit a stack taller than every cap', () => {
        const layout = layoutChart(
            [
                cat({
                    maxHours: 20,
                    activities: [{ id: 1, hours: 100, status: 'approved' }],
                }),
            ],
            500,
        );

        expect(layout.max).toBe(100);
        expect(layout.columns[0].boxes[0].size).toBe(500);
    });
});

describe('toChartCategories', () => {
    it('drops rejected activities and groups the rest by category', () => {
        const result = toChartCategories(
            [{ id: 1, name: 'Ensino', color: 'cyan', maxHours: 80 }],
            [
                { id: 1, hours: 10, status: 'approved', categoryId: 1 },
                { id: 2, hours: 5, status: 'rejected', categoryId: 1 },
                { id: 3, hours: 7, status: 'pending', categoryId: 2 },
            ],
        );

        expect(result[0].activities.map((a) => a.id)).toEqual([1]);
    });
});

describe('boxTitleLines', () => {
    it('fits as many whole 15 px title lines as the box holds above the hours', () => {
        // 12 px de respiro, 15 px da linha das horas, 6 px de fios e folga
        expect(boxTitleLines(32, 'vertical')).toBe(0);
        expect(boxTitleLines(48, 'vertical')).toBe(1);
        expect(boxTitleLines(63, 'vertical')).toBe(2);
        expect(boxTitleLines(78, 'vertical')).toBe(3);
    });

    it('stops at four lines in tall boxes', () => {
        expect(boxTitleLines(280, 'vertical')).toBe(4);
    });

    it('keeps one line in the horizontal (mobile) rows', () => {
        expect(boxTitleLines(44, 'horizontal')).toBe(1);
        expect(boxTitleLines(300, 'horizontal')).toBe(1);
    });
});
