import { Form, Head, Link, router } from '@inertiajs/react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { categoryFill } from '@/lib/category-colors';
import { formatDate } from '@/lib/format';
import {
    approve as approveEnrollment,
    reject as rejectEnrollment,
} from '@/routes/coordinator/enrollments';
import { show } from '@/routes/coordinator/review';
import type { CategoryColor } from '@/types';

type QueueItem = {
    id: number;
    title: string;
    hours: number;
    student: string;
    registrationNumber: string | null;
    category: { name: string; color: CategoryColor };
    submittedAt: string;
};

type PendingEnrollment = {
    id: number;
    name: string;
    email: string;
    registrationNumber: string;
    requestedAt: string;
};

type Props = {
    course: { id: number; name: string; requiredHours: number } | null;
    queue: QueueItem[];
    enrollments: PendingEnrollment[];
    stats: { pending: number; students: number } | null;
};

const sectionTitle =
    'condensed border-b-2 border-ink pb-2 text-xs font-semibold tracking-[0.14em] uppercase';

export default function CoordinatorDashboard({
    course,
    queue,
    enrollments,
    stats,
}: Props) {
    if (!course || !stats) {
        return (
            <>
                <Head title="Coordenação" />
                <section className="mx-auto w-full max-w-xl px-4 py-16">
                    <h1 className="text-2xl font-semibold">
                        Nenhum curso vinculado
                    </h1>
                    <p className="mt-3 text-ink-soft">
                        Você ainda não coordena nenhum curso. Peça à
                        administração para vincular um curso à sua conta.
                    </p>
                </section>
            </>
        );
    }

    return (
        <>
            <Head title="Fila de revisão" />
            <div className="mx-auto w-full max-w-7xl px-4 py-8">
                <header className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-ink pb-6">
                    <div>
                        <h1 className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <span className="text-7xl leading-none font-semibold condensed tabular-nums">
                                {stats.pending}
                            </span>
                            <span className="text-xl">
                                {stats.pending === 1
                                    ? 'comprovante aguardando'
                                    : 'comprovantes aguardando'}
                            </span>
                        </h1>
                        <p className="mt-3 text-sm text-ink-soft">
                            {course.name} · {course.requiredHours} h exigidas ·{' '}
                            {stats.students}{' '}
                            {stats.students === 1
                                ? 'aluno ativo'
                                : 'alunos ativos'}
                        </p>
                    </div>
                    {queue.length > 0 && (
                        <Link
                            href={show(queue[0].id)}
                            prefetch
                            className="inline-flex h-10 items-center bg-ink px-4 font-medium text-paper hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        >
                            Começar revisão
                        </Link>
                    )}
                </header>

                <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
                    <section aria-labelledby="queue-title">
                        <h2 id="queue-title" className={sectionTitle}>
                            Fila · mais antigos primeiro
                        </h2>
                        {queue.length === 0 ? (
                            <p className="py-6 text-sm text-ink-soft">
                                Fila vazia. Nenhum comprovante aguardando.
                            </p>
                        ) : (
                            <>
                                <ol className="divide-y divide-rule">
                                    {queue.map((item, index) => (
                                        <li key={item.id}>
                                            <Link
                                                href={show(item.id)}
                                                prefetch={index < 3}
                                                className="grid grid-cols-[1.25rem_12px_1fr_auto] items-center gap-3 px-2 py-3 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink sm:grid-cols-[2rem_12px_1fr_auto]"
                                            >
                                                <span className="text-right text-xs text-ink-soft condensed tabular-nums">
                                                    {index + 1}
                                                </span>
                                                <span
                                                    aria-hidden
                                                    className="size-3"
                                                    style={categoryFill(
                                                        item.category.color,
                                                    )}
                                                />
                                                <span className="min-w-0">
                                                    <span className="line-clamp-2 font-medium sm:line-clamp-1">
                                                        {item.title}
                                                    </span>
                                                    <span className="block text-xs text-ink-soft condensed">
                                                        {item.student} ·{' '}
                                                        {item.registrationNumber ??
                                                            '—'}{' '}
                                                        · {item.category.name} ·{' '}
                                                        {formatDate(
                                                            item.submittedAt,
                                                        )}
                                                    </span>
                                                </span>
                                                <span className="condensed tabular-nums">
                                                    {item.hours} h
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ol>
                                {queue.length < stats.pending && (
                                    <p className="border-t border-rule py-3 text-xs text-ink-soft">
                                        Mostrando os {queue.length} mais antigos
                                        de {stats.pending}.
                                    </p>
                                )}
                            </>
                        )}
                    </section>

                    {/* abaixo de lg, matrículas aguardando vêm antes da fila:
                        são poucas e travam o envio dos alunos */}
                    <section
                        aria-labelledby="enrollments-title"
                        className={
                            enrollments.length > 0
                                ? 'order-first lg:order-none'
                                : undefined
                        }
                    >
                        <h2 id="enrollments-title" className={sectionTitle}>
                            Matrículas aguardando
                        </h2>
                        {enrollments.length === 0 ? (
                            <p className="py-6 text-sm text-ink-soft">
                                Nenhuma matrícula aguardando.
                            </p>
                        ) : (
                            <ul className="divide-y divide-rule">
                                {enrollments.map((enrollment) => (
                                    <li key={enrollment.id} className="py-3">
                                        <p className="font-medium">
                                            {enrollment.name}
                                        </p>
                                        <p className="text-xs text-ink-soft condensed">
                                            {enrollment.registrationNumber} ·{' '}
                                            {enrollment.email} ·{' '}
                                            {formatDate(enrollment.requestedAt)}
                                        </p>
                                        <div className="mt-2 flex gap-2">
                                            <Form
                                                {...approveEnrollment.form(
                                                    enrollment.id,
                                                )}
                                                options={{
                                                    preserveScroll: true,
                                                }}
                                            >
                                                {({ processing }) => (
                                                    <Button
                                                        size="sm"
                                                        disabled={processing}
                                                        aria-label={`Aprovar matrícula de ${enrollment.name}`}
                                                    >
                                                        Aprovar
                                                    </Button>
                                                )}
                                            </Form>
                                            <ConfirmDialog
                                                title={`Recusar a matrícula de ${enrollment.name}?`}
                                                description="A recusa é definitiva: o aluno verá que a matrícula foi recusada e não poderá enviar atividades."
                                                confirmLabel="Recusar matrícula"
                                                onConfirm={() =>
                                                    router.post(
                                                        rejectEnrollment.url(
                                                            enrollment.id,
                                                        ),
                                                        {},
                                                        {
                                                            preserveScroll: true,
                                                        },
                                                    )
                                                }
                                            >
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    aria-label={`Recusar matrícula de ${enrollment.name}`}
                                                >
                                                    Recusar
                                                </Button>
                                            </ConfirmDialog>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}
