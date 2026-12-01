import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { ActivityList } from '@/components/activity-list';
import { ActivityPanel } from '@/components/activity-panel';
import { FlowChart } from '@/components/flowchart/flow-chart';
import { ProgressStrip } from '@/components/progress-strip';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useMediaQuery } from '@/hooks/use-media-query';
import { dashboard, report } from '@/routes/student';
import { create, seen } from '@/routes/student/activities';
import type { ActivityItem, StudentProgress } from '@/types';

type Props = {
    progress: StudentProgress;
    activities: ActivityItem[];
    selectedId: number | null;
};

export default function StudentDashboard({
    progress,
    activities,
    selectedId,
}: Props) {
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
    const selected = activities.find((a) => a.id === selectedId) ?? null;
    const selectedCategory = progress.categories.find(
        (c) => c.id === selected?.categoryId,
    );

    const select = (id: number | null) => {
        router.get(
            dashboard.url({ query: id === null ? {} : { atividade: id } }),
            {},
            {
                only: ['selectedId'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    useEffect(() => {
        if (selected?.unseen) {
            router.patch(
                seen.url(selected.id),
                {},
                {
                    only: ['activities', 'badges'],
                    preserveState: true,
                    preserveScroll: true,
                },
            );
        }
    }, [selected?.id, selected?.unseen]);

    const panel = (
        <ActivityPanel
            activity={selected}
            category={selectedCategory}
            canWithdraw
        />
    );

    return (
        <>
            <Head title="Painel" />
            <div className="mx-auto w-full max-w-7xl px-4 py-6">
                <h1 className="sr-only">Painel</h1>
                <ProgressStrip
                    progress={progress}
                    action={
                        <div className="flex flex-wrap items-center gap-3">
                            <a
                                href={report.url()}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm underline underline-offset-4"
                            >
                                Baixar relatório (PDF)
                            </a>
                            <Link
                                href={create()}
                                className="inline-flex h-10 items-center bg-ink px-4 font-medium text-paper hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                            >
                                Enviar atividade
                            </Link>
                        </div>
                    }
                />
                <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
                    <FlowChart
                        progress={progress}
                        activities={activities}
                        selectedId={selectedId}
                        onSelect={select}
                        onSelectCategory={setCategoryFilter}
                    />
                    {isDesktop && (
                        <div className="lg:sticky lg:top-6 lg:self-start">
                            {panel}
                        </div>
                    )}
                </div>
                <ActivityList
                    activities={activities}
                    categories={progress.categories}
                    selectedId={selectedId}
                    onSelect={select}
                    filter={categoryFilter}
                    onClearFilter={() => setCategoryFilter(null)}
                />
            </div>
            {!isDesktop && (
                <Sheet
                    open={selected !== null}
                    onOpenChange={(open) => !open && select(null)}
                >
                    <SheetContent
                        side="bottom"
                        className="max-h-[85svh] overflow-y-auto bg-paper p-0"
                    >
                        <SheetTitle className="sr-only">
                            {selected?.title ?? 'Atividade'}
                        </SheetTitle>
                        {panel}
                    </SheetContent>
                </Sheet>
            )}
        </>
    );
}
