import { Form, Head, Link } from '@inertiajs/react';
import { ProgressLine } from '@/components/progress-line';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index, show } from '@/routes/coordinator/students';
import type { EnrollmentStatus, Paginated, StudentProgress } from '@/types';

type StudentRow = {
    id: number;
    name: string;
    registrationNumber: string | null;
    enrollmentStatus: EnrollmentStatus | null;
    progress: StudentProgress;
};

type Props = { search: string; students: Paginated<StudentRow> };

const ENROLLMENT_LABEL: Record<EnrollmentStatus, string> = {
    pending: 'aguardando aprovação',
    approved: 'ativo',
    rejected: 'matrícula recusada',
};

export default function StudentsIndex({ search, students }: Props) {
    return (
        <>
            <Head title="Alunos" />
            <div className="mx-auto w-full max-w-7xl px-4 py-8">
                <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Alunos
                    </h1>
                    <Form
                        {...index.form()}
                        className="flex w-full gap-2 sm:w-auto"
                        role="search"
                    >
                        <Label htmlFor="busca" className="sr-only">
                            Buscar por nome ou matrícula
                        </Label>
                        <Input
                            id="busca"
                            name="busca"
                            defaultValue={search}
                            placeholder="Nome ou matrícula"
                            className="flex-1 sm:w-64 sm:flex-none"
                        />
                        <Button type="submit" variant="outline">
                            Buscar
                        </Button>
                    </Form>
                </header>

                {students.data.length === 0 ? (
                    <p className="py-8 text-ink-soft">
                        {search
                            ? `Nenhum aluno encontrado para “${search}”.`
                            : 'Nenhum aluno matriculado ainda.'}
                    </p>
                ) : (
                    <ul className="divide-y divide-rule">
                        {students.data.map((s) => (
                            <li key={s.id}>
                                <Link
                                    href={show(s.id)}
                                    className="-mx-2 grid grid-cols-1 gap-2 px-2 py-4 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink sm:grid-cols-[1fr_minmax(240px,2fr)_120px] sm:items-center sm:gap-6"
                                >
                                    <span>
                                        <span className="block font-medium">
                                            {s.name}
                                        </span>
                                        <span className="block text-xs text-ink-soft condensed">
                                            {s.registrationNumber ?? '—'}
                                            {s.enrollmentStatus &&
                                            s.enrollmentStatus !== 'approved'
                                                ? ` · ${ENROLLMENT_LABEL[s.enrollmentStatus]}`
                                                : ''}
                                        </span>
                                    </span>
                                    <ProgressLine progress={s.progress} />
                                    <span className="text-right condensed tabular-nums">
                                        {s.progress.counted} /{' '}
                                        {s.progress.required} h
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                {students.last_page > 1 && (
                    <nav
                        aria-label="Paginação"
                        className="mt-6 flex items-center justify-between text-sm"
                    >
                        {students.prev_page_url ? (
                            <Link
                                href={students.prev_page_url}
                                className="underline underline-offset-4"
                            >
                                Anterior
                            </Link>
                        ) : (
                            <span />
                        )}
                        <span className="condensed tabular-nums">
                            Página {students.current_page} de{' '}
                            {students.last_page}
                        </span>
                        {students.next_page_url ? (
                            <Link
                                href={students.next_page_url}
                                className="underline underline-offset-4"
                            >
                                Próxima
                            </Link>
                        ) : (
                            <span />
                        )}
                    </nav>
                )}
            </div>
        </>
    );
}
