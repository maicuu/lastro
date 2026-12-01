import { Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { create, destroy, edit } from '@/routes/admin/courses';

type CourseRow = {
    id: number;
    name: string;
    requiredHours: number;
    coordinator: string | null;
    studentsCount: number;
    categoriesCount: number;
};

export default function AdminCourses({ courses }: { courses: CourseRow[] }) {
    const remove = (course: CourseRow) => {
        if (window.confirm(`Excluir o curso ${course.name}?`)) {
            router.delete(destroy.url(course.id), { preserveScroll: true });
        }
    };

    return (
        <>
            <Head title="Cursos" />
            <div className="mx-auto w-full max-w-5xl px-4 py-8">
                <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Cursos
                    </h1>
                    <Link
                        href={create()}
                        className="inline-flex h-10 items-center bg-ink px-4 font-medium text-paper hover:bg-ink/85"
                    >
                        Novo curso
                    </Link>
                </header>
                {courses.length === 0 ? (
                    <p className="py-8 text-ink-soft">
                        Nenhum curso cadastrado. Crie um curso e vincule um
                        coordenador.
                    </p>
                ) : (
                    <table className="mt-4 w-full border-collapse text-sm">
                        <thead>
                            <tr className="border-b-2 border-ink text-left">
                                <th
                                    scope="col"
                                    className="py-2 pr-4 font-semibold"
                                >
                                    Curso
                                </th>
                                <th
                                    scope="col"
                                    className="hidden py-2 pr-4 text-right font-semibold sm:table-cell"
                                >
                                    Carga exigida
                                </th>
                                <th
                                    scope="col"
                                    className="hidden py-2 pr-4 font-semibold sm:table-cell"
                                >
                                    Coordenação
                                </th>
                                <th
                                    scope="col"
                                    className="hidden py-2 pr-4 text-right font-semibold sm:table-cell"
                                >
                                    Alunos
                                </th>
                                <th scope="col" className="py-2">
                                    <span className="sr-only">Ações</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="tabular-nums">
                            {courses.map((course) => (
                                <tr
                                    key={course.id}
                                    className="border-b border-rule"
                                >
                                    <th
                                        scope="row"
                                        className="py-3 pr-4 text-left font-medium"
                                    >
                                        {course.name}
                                        <span className="block text-xs font-normal text-ink-soft">
                                            {course.categoriesCount === 1
                                                ? '1 categoria'
                                                : `${course.categoriesCount} categorias`}
                                        </span>
                                        <span className="mt-1 block text-xs font-normal text-ink-soft sm:hidden">
                                            {course.requiredHours} h exigidas
                                            {' · '}
                                            {course.coordinator ??
                                                'sem coordenação'}
                                            {' · '}
                                            {course.studentsCount === 1
                                                ? '1 aluno'
                                                : `${course.studentsCount} alunos`}
                                        </span>
                                    </th>
                                    <td className="hidden py-3 pr-4 text-right sm:table-cell">
                                        {course.requiredHours} h
                                    </td>
                                    <td className="hidden py-3 pr-4 sm:table-cell">
                                        {course.coordinator ?? (
                                            <span className="text-ink-soft">
                                                sem coordenação
                                            </span>
                                        )}
                                    </td>
                                    <td className="hidden py-3 pr-4 text-right sm:table-cell">
                                        {course.studentsCount}
                                    </td>
                                    <td className="py-3 text-right">
                                        <span className="inline-flex gap-2">
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                            >
                                                <Link href={edit(course.id)}>
                                                    Editar
                                                </Link>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => remove(course)}
                                            >
                                                Excluir
                                            </Button>
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}
