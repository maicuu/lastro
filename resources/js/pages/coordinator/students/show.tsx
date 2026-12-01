import { Head, Link } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { ActivityList } from '@/components/activity-list';
import { ActivityPanel } from '@/components/activity-panel';
import { FlowChart } from '@/components/flowchart/flow-chart';
import { ProgressStrip } from '@/components/progress-strip';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useMediaQuery } from '@/hooks/use-media-query';
import { show as reviewShow } from '@/routes/coordinator/review';
import { index, report } from '@/routes/coordinator/students';
import type { ActivityItem, StudentProgress } from '@/types';

type Props = {
    student: {
        id: number;
        name: string;
        email: string;
        registrationNumber: string | null;
    };
    progress: StudentProgress;
    activities: ActivityItem[];
};

export default function StudentShow({ student, progress, activities }: Props) {
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const lastTrigger = useRef<HTMLElement | null>(null);
    const selected = activities.find((a) => a.id === selectedId) ?? null;

    const select = (id: number) => {
        if (document.activeElement instanceof HTMLElement) {
            lastTrigger.current = document.activeElement;
        }

        setSelectedId(id);
    };

    const panel = (
        <div className="space-y-3">
            {selected?.status === 'pending' && (
                <Link
                    href={reviewShow(selected.id)}
                    className="inline-flex h-10 items-center bg-ink px-4 font-medium text-paper hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                    Revisar esta atividade
                </Link>
            )}
            <ActivityPanel
                activity={selected}
                category={progress.categories.find(
                    (c) => c.id === selected?.categoryId,
                )}
                placeholder={
                    activities.length === 0
                        ? 'Este aluno ainda não enviou atividades.'
                        : undefined
                }
            />
        </div>
    );

    return (
        <>
            <Head title={student.name} />
            <div className="mx-auto w-full max-w-7xl px-4 py-8">
                <Link
                    href={index()}
                    className="text-sm underline underline-offset-4"
                >
                    Alunos
                </Link>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                    {student.name}
                </h1>
                <p className="text-sm text-ink-soft condensed">
                    Matrícula {student.registrationNumber ?? '—'} ·{' '}
                    {student.email}
                </p>
                <div className="mt-6">
                    <ProgressStrip
                        progress={progress}
                        action={
                            <a
                                href={report.url(student.id)}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm underline underline-offset-4"
                            >
                                Relatório do aluno (PDF)
                            </a>
                        }
                    />
                </div>
                <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
                    <FlowChart
                        progress={progress}
                        activities={activities}
                        selectedId={selectedId}
                        onSelect={select}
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
                    emptyMessage="Este aluno ainda não enviou atividades."
                />
            </div>
            {!isDesktop && (
                <Sheet
                    open={selected !== null}
                    onOpenChange={(open) => !open && setSelectedId(null)}
                >
                    <SheetContent
                        side="bottom"
                        className="max-h-[85svh] gap-0 overflow-y-auto bg-paper p-4"
                        aria-describedby={undefined}
                        onOpenAutoFocus={(event) => {
                            // o foco começa no próprio painel, não no PDF: com
                            // ele no iframe, Esc não fecha o painel
                            event.preventDefault();
                            (event.currentTarget as HTMLElement).focus();
                        }}
                        onCloseAutoFocus={(event) => {
                            event.preventDefault();
                            lastTrigger.current?.focus({ preventScroll: true });
                        }}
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
