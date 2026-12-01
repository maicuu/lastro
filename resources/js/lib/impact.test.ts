import { describe, expect, it } from 'vitest';
import { describeImpact, describeReviewImpact, impactPreview } from './impact';

describe('impactPreview', () => {
    it('splits hours at the remaining capacity', () => {
        expect(impactPreview({ remainingCapacity: 8 }, 12)).toEqual({
            hours: 12,
            wouldCount: 8,
            wouldExceed: 4,
        });
    });

    it('counts everything when there is no cap', () => {
        expect(impactPreview({ remainingCapacity: null }, 12)).toEqual({
            hours: 12,
            wouldCount: 12,
            wouldExceed: 0,
        });
    });
});

describe('copy', () => {
    it('explains partial counting to the student', () => {
        expect(
            describeImpact(
                { hours: 12, wouldCount: 8, wouldExceed: 4 },
                'Extensão',
            ),
        ).toBe(
            'Se validada, 8 h contam e 4 h ficam acima do teto de Extensão.',
        );
    });

    it('explains partial counting to the coordinator', () => {
        expect(
            describeReviewImpact(
                { hours: 12, wouldCount: 8, wouldExceed: 4 },
                'Extensão',
            ),
        ).toBe(
            'Validar soma 12 h a Extensão: 8 h contam, 4 h ficam acima do teto.',
        );
    });

    it('says every hour counts when nothing exceeds the cap', () => {
        const impact = { hours: 6, wouldCount: 6, wouldExceed: 0 };

        expect(describeImpact(impact, 'Extensão')).toBe(
            'Se validada, as 6 h contam para a meta.',
        );
        expect(describeReviewImpact(impact, 'Extensão')).toBe(
            'Validar soma 6 h a Extensão, e todas contam.',
        );
    });

    it('says nothing counts once the cap is reached', () => {
        const impact = { hours: 6, wouldCount: 0, wouldExceed: 6 };

        expect(describeImpact(impact, 'Extensão')).toBe(
            'Extensão já atingiu o teto: estas 6 h não contariam para a meta.',
        );
        expect(describeReviewImpact(impact, 'Extensão')).toBe(
            'Validar registra 6 h em Extensão, mas nenhuma conta: o teto já foi atingido.',
        );
    });
});
