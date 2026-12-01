import { describe, expect, it } from 'vitest';
import {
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
