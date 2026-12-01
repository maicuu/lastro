import { useMemo, useState } from 'react';
import { CategoryColumn } from '@/components/flowchart/category-column';
import { FlowChartTable } from '@/components/flowchart/flow-chart-table';
import { FlowChartLegend } from '@/components/flowchart/legend';
import { useElementSize } from '@/hooks/use-element-size';
import { useMediaQuery } from '@/hooks/use-media-query';
import { layoutChart, toChartCategories } from '@/lib/flowchart-layout';
import { cn } from '@/lib/utils';
import type { ActivityItem, StudentProgress } from '@/types';

type Props = {
    progress: StudentProgress;
    activities: ActivityItem[];
    selectedId?: number | null;
    onSelect?: (id: number) => void;
    onSelectCategory?: (id: number) => void;
    filterCategoryId?: number | null;
    height?: number;
    decorative?: boolean;
};

export function FlowChart({
    progress,
    activities,
    selectedId = null,
    onSelect,
    onSelectCategory,
    filterCategoryId = null,
    height = 560,
    decorative = false,
}: Props) {
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const [asTable, setAsTable] = useState(false);
    const [ref, size] = useElementSize<HTMLDivElement>();
    const byId = useMemo(
        () => new Map(activities.map((a) => [a.id, a])),
        [activities],
    );
    const chart = useMemo(
        () => toChartCategories(progress.categories, activities),
        [progress.categories, activities],
    );
    const orientation = isDesktop ? 'vertical' : 'horizontal';
    const extent = isDesktop ? height : Math.max(size.width, 160);
    const layout = layoutChart(chart, extent);

    if (progress.categories.length === 0) {
        return (
            <p className="border border-dashed border-rule p-6 text-sm text-ink-soft">
                Este curso ainda não tem categorias cadastradas. Fale com a
                coordenação.
            </p>
        );
    }

    return (
        <section
            aria-labelledby={decorative ? undefined : 'flowchart-title'}
            aria-hidden={decorative || undefined}
            inert={decorative || undefined}
        >
            {!decorative && (
                <div className="flex items-baseline justify-between gap-4">
                    <h2
                        id="flowchart-title"
                        className="text-xs font-semibold tracking-[0.14em] uppercase condensed"
                    >
                        Fluxograma de integralização
                    </h2>
                    <button
                        type="button"
                        onClick={() => setAsTable((value) => !value)}
                        className="shrink-0 text-sm whitespace-nowrap underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                    >
                        {asTable ? 'Ver como fluxograma' : 'Ver como tabela'}
                    </button>
                </div>
            )}
            {asTable ? (
                <FlowChartTable progress={progress} />
            ) : (
                <div
                    key={orientation}
                    ref={ref}
                    className={cn(
                        'mt-6',
                        isDesktop ? 'grid gap-5' : 'flex flex-col gap-6',
                    )}
                    style={
                        isDesktop
                            ? {
                                  gridTemplateColumns: `repeat(${chart.length}, minmax(0, 1fr))`,
                              }
                            : undefined
                    }
                >
                    {progress.categories.map((category, index) => (
                        <CategoryColumn
                            key={category.id}
                            category={category}
                            column={layout.columns[index]}
                            extent={extent}
                            orientation={orientation}
                            activities={byId}
                            selectedId={selectedId}
                            onSelect={onSelect}
                            onSelectCategory={onSelectCategory}
                            filtering={filterCategoryId === category.id}
                        />
                    ))}
                </div>
            )}
            {!decorative && !asTable && <FlowChartLegend />}
        </section>
    );
}
