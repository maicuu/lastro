import { Form, Link, router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { SETTLE_MS } from '@/components/flowchart/activity-box';
import { CategoryColumn } from '@/components/flowchart/category-column';
import InputError from '@/components/input-error';
import { StatusMark } from '@/components/status-mark';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useHotkeys } from '@/hooks/use-hotkeys';
import { useMediaQuery } from '@/hooks/use-media-query';
import { layoutChart, toChartCategories } from '@/lib/flowchart-layout';
import { formatDate } from '@/lib/format';
import { describeReviewImpact } from '@/lib/impact';
import { reviewColumn } from '@/lib/review-column';
import { dashboard } from '@/routes/coordinator';
import {
    approve as approveRoute,
    reject as rejectRoute,
    show,
} from '@/routes/coordinator/review';
import type { ActivityItem, CategoryProgress, ValidationImpact } from '@/types';

export type ReviewProps = {
    activity: ActivityItem;
    student: { id: number; name: string; registrationNumber: string | null };
    category: CategoryProgress | null;
    categoryActivities: ActivityItem[];
    totals: { counted: number; required: number; remaining: number };
    impact: ValidationImpact | null;
    queue: {
        position: number | null;
        total: number;
        previousId: number | null;
        nextId: number | null;
    };
};

const MINI_HEIGHT = 220;
/** quanto a caixa assentada fica à vista antes de seguir para a próxima */
const SETTLE_HOLD_MS = 180;

export function ReviewRail({
    activity,
    student,
    category,
    categoryActivities,
    totals,
    impact,
    queue,
}: ReviewProps) {
    const [settling, setSettling] = useState(false);
    const [rejecting, setRejecting] = useState(false);
    const [helpOpen, setHelpOpen] = useState(false);
    const reasonRef = useRef<HTMLTextAreaElement>(null);
    const rejectButtonRef = useRef<HTMLButtonElement>(null);
    const approveTimer = useRef<number | null>(null);
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
    const pending = activity.status === 'pending';

    useEffect(
        () => () => {
            if (approveTimer.current !== null) {
                window.clearTimeout(approveTimer.current);
            }
        },
        [],
    );

    const approve = () => {
        if (!pending || settling) {
            return;
        }

        setSettling(true);
        approveTimer.current = window.setTimeout(
            () => {
                approveTimer.current = null;
                router.post(
                    approveRoute.url(activity.id),
                    {},
                    { onFinish: () => setSettling(false) },
                );
            },
            reducedMotion ? 0 : SETTLE_MS + SETTLE_HOLD_MS,
        );
    };

    const startReject = () => {
        if (!pending) {
            return;
        }

        setRejecting(true);
        requestAnimationFrame(() => reasonRef.current?.focus());
    };

    const cancelReject = () => {
        setRejecting(false);
        requestAnimationFrame(() => rejectButtonRef.current?.focus());
    };

    const go = (id: number | null) => {
        if (id !== null) {
            router.visit(show.url(id));
        }
    };

    // com a ajuda aberta nenhum atalho age; com o motivo aberto, V, J e K
    // ficam desligados (navegar descartaria o motivo digitado)
    useHotkeys(
        helpOpen
            ? {}
            : {
                  ...(rejecting
                      ? {}
                      : {
                            v: approve,
                            j: () => go(queue.nextId),
                            k: () => go(queue.previousId),
                        }),
                  r: startReject,
                  '?': () => setHelpOpen(true),
              },
    );

    const columnActivities = useMemo(
        () => reviewColumn(categoryActivities, activity.id, settling),
        [categoryActivities, activity.id, settling],
    );
    const mini = category
        ? layoutChart(
              toChartCategories([category], columnActivities),
              MINI_HEIGHT,
          )
        : null;

    return (
        <aside
            aria-label="Decisão"
            className="flex flex-col border-ink bg-paper lg:overflow-y-auto lg:border-l-2"
        >
            <div className="flex items-center justify-between gap-2 border-b border-rule px-5 py-3">
                <Link
                    href={dashboard()}
                    className="text-sm underline underline-offset-4"
                >
                    Fila
                </Link>
                <span className="text-xs tracking-wide uppercase condensed tabular-nums">
                    {queue.position
                        ? `${queue.position} de ${queue.total}`
                        : `${queue.total} na fila`}
                </span>
                <span className="flex gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={queue.previousId === null}
                        onClick={() => go(queue.previousId)}
                        aria-keyshortcuts="K"
                    >
                        Anterior
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled={queue.nextId === null}
                        onClick={() => go(queue.nextId)}
                        aria-keyshortcuts="J"
                    >
                        Próxima
                    </Button>
                </span>
            </div>

            <div className="space-y-5 px-5 py-5">
                <div>
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-xs text-ink-soft condensed tabular-nums">
                        Matrícula {student.registrationNumber ?? '—'} ·{' '}
                        {totals.counted} de {totals.required} h integralizadas
                    </p>
                </div>
                <div>
                    <h1 className="text-xl leading-snug font-semibold">
                        {activity.title}
                    </h1>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft condensed tabular-nums">
                        <StatusMark
                            status={settling ? 'approved' : activity.status}
                            className="text-ink"
                        />
                        <span>
                            {activity.hours} h · enviada em{' '}
                            {formatDate(activity.submittedAt)}
                        </span>
                    </p>
                </div>
                {category && mini && (
                    <div className="grid grid-cols-[112px_1fr] items-end gap-4 pt-6">
                        <CategoryColumn
                            category={category}
                            column={mini.columns[0]}
                            extent={MINI_HEIGHT}
                            orientation="vertical"
                            activities={
                                new Map(columnActivities.map((a) => [a.id, a]))
                            }
                            highlightedId={activity.id}
                            settleId={pending ? activity.id : null}
                            settled={settling}
                        />
                        {impact && (
                            <p className="border-l-2 border-ink pl-3 text-sm">
                                {describeReviewImpact(impact, category.name)}
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* a decisão fica sempre à vista, também no celular */}
            <div className="sticky bottom-0 mt-auto border-t-2 border-ink bg-paper px-5 py-5">
                {!pending && (
                    <p className="text-sm">
                        Decisão registrada:{' '}
                        <strong>{activity.statusLabel}</strong>
                        {activity.rejectionReason
                            ? ` · ${activity.rejectionReason}`
                            : ''}
                    </p>
                )}
                {pending && !rejecting && (
                    <div className="grid grid-cols-2 gap-2">
                        <Button
                            className="h-11"
                            onClick={approve}
                            disabled={settling}
                            aria-keyshortcuts="V"
                        >
                            Validar{' '}
                            <kbd className="ml-2 text-xs condensed opacity-70">
                                V
                            </kbd>
                        </Button>
                        <Button
                            ref={rejectButtonRef}
                            className="h-11"
                            variant="outline"
                            onClick={startReject}
                            aria-keyshortcuts="R"
                        >
                            Rejeitar{' '}
                            <kbd className="ml-2 text-xs condensed opacity-70">
                                R
                            </kbd>
                        </Button>
                    </div>
                )}
                {pending && rejecting && (
                    <Form
                        {...rejectRoute.form(activity.id)}
                        className="grid gap-2"
                    >
                        {({ processing, errors }) => (
                            <>
                                <Label htmlFor="reason">
                                    Motivo da rejeição
                                </Label>
                                <textarea
                                    ref={reasonRef}
                                    id="reason"
                                    name="reason"
                                    required
                                    minLength={10}
                                    maxLength={500}
                                    rows={3}
                                    aria-invalid={
                                        errors.reason ? true : undefined
                                    }
                                    aria-describedby={
                                        errors.reason
                                            ? 'reason-hint reason-error'
                                            : 'reason-hint'
                                    }
                                    className="w-full border border-input bg-transparent p-2 text-sm"
                                />
                                <p
                                    id="reason-hint"
                                    className="text-xs text-ink-soft"
                                >
                                    O aluno verá este texto. Diga o que
                                    corrigir.
                                </p>
                                <InputError
                                    id="reason-error"
                                    message={errors.reason}
                                />
                                <div className="flex gap-2">
                                    <Button type="submit" disabled={processing}>
                                        Rejeitar
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={cancelReject}
                                    >
                                        Cancelar
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                )}
                <button
                    type="button"
                    onClick={() => setHelpOpen(true)}
                    className="mt-3 text-xs text-ink-soft underline underline-offset-4"
                >
                    Atalhos de teclado (?)
                </button>
            </div>

            <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
                <DialogContent
                    className="bg-paper"
                    aria-describedby={undefined}
                >
                    <DialogTitle>Atalhos da revisão</DialogTitle>
                    <dl className="grid grid-cols-[3rem_1fr] gap-y-2 text-sm">
                        <dt>
                            <kbd>V</kbd>
                        </dt>
                        <dd>Validar</dd>
                        <dt>
                            <kbd>R</kbd>
                        </dt>
                        <dd>Rejeitar (abre o campo do motivo)</dd>
                        <dt>
                            <kbd>J</kbd>
                        </dt>
                        <dd>
                            Próxima da fila (depois da última, volta à primeira)
                        </dd>
                        <dt>
                            <kbd>K</kbd>
                        </dt>
                        <dd>Anterior da fila</dd>
                        <dt>
                            <kbd>?</kbd>
                        </dt>
                        <dd>Mostrar esta ajuda</dd>
                    </dl>
                    <p className="text-sm text-ink-soft">
                        Com o campo do motivo aberto, V, J e K ficam desligados
                        até você enviar a rejeição ou cancelar.
                    </p>
                </DialogContent>
            </Dialog>
        </aside>
    );
}
