import type { CategoryProgress, ValidationImpact } from '@/types';

export function impactPreview(
    category: Pick<CategoryProgress, 'remainingCapacity'>,
    hours: number,
): ValidationImpact {
    const wouldCount =
        category.remainingCapacity === null
            ? hours
            : Math.min(hours, category.remainingCapacity);

    return { hours, wouldCount, wouldExceed: hours - wouldCount };
}

export function describeImpact(
    impact: ValidationImpact,
    categoryName: string,
): string {
    if (impact.wouldExceed === 0) {
        return `Se validada, as ${impact.hours} h contam para a meta.`;
    }

    if (impact.wouldCount === 0) {
        return `${categoryName} já atingiu o teto: estas ${impact.hours} h não contariam para a meta.`;
    }

    return `Se validada, ${impact.wouldCount} h contam e ${impact.wouldExceed} h ficam acima do teto de ${categoryName}.`;
}

export function describeReviewImpact(
    impact: ValidationImpact,
    categoryName: string,
): string {
    if (impact.wouldExceed === 0) {
        return `Validar soma ${impact.hours} h a ${categoryName}, e todas contam.`;
    }

    if (impact.wouldCount === 0) {
        return `Validar registra ${impact.hours} h em ${categoryName}, mas nenhuma conta: o teto já foi atingido.`;
    }

    return `Validar soma ${impact.hours} h a ${categoryName}: ${impact.wouldCount} h contam, ${impact.wouldExceed} h ficam acima do teto.`;
}
