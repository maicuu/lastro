import { Head, Link, router } from '@inertiajs/react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { categoryFill } from '@/lib/category-colors';
import { create, destroy, edit } from '@/routes/coordinator/categories';
import type { CategoryColor } from '@/types';

type Category = {
    id: number;
    name: string;
    description: string | null;
    maxHours: number | null;
    color: CategoryColor;
    activitiesCount: number;
};

type Props = {
    course: { name: string; requiredHours: number };
    categories: Category[];
};

export default function CategoriesIndex({ course, categories }: Props) {
    const remove = (category: Category) => {
        router.delete(destroy.url(category.id), { preserveScroll: true });
    };

    return (
        <>
            <Head title="Categorias" />
            <div className="mx-auto w-full max-w-5xl px-4 py-8">
                <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight">
                            Categorias
                        </h1>
                        <p className="mt-1 text-sm text-ink-soft">
                            {course.name} · {course.requiredHours} h exigidas
                        </p>
                    </div>
                    <Link
                        href={create()}
                        className="inline-flex h-10 items-center bg-ink px-4 font-medium text-paper hover:bg-ink/85"
                    >
                        Nova categoria
                    </Link>
                </header>
                {categories.length === 0 ? (
                    <p className="py-8 text-ink-soft">
                        Nenhuma categoria ainda. Crie as categorias e os tetos
                        antes de os alunos enviarem atividades.
                    </p>
                ) : (
                    <table className="mt-4 w-full border-collapse text-sm">
                        <thead>
                            <tr className="border-b-2 border-ink text-left">
                                <th
                                    scope="col"
                                    className="py-2 pr-4 font-semibold"
                                >
                                    Categoria
                                </th>
                                <th
                                    scope="col"
                                    className="hidden py-2 pr-4 text-right font-semibold sm:table-cell"
                                >
                                    Teto
                                </th>
                                <th
                                    scope="col"
                                    className="hidden py-2 pr-4 text-right font-semibold sm:table-cell"
                                >
                                    Atividades
                                </th>
                                <th scope="col" className="py-2">
                                    <span className="sr-only">Ações</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="tabular-nums">
                            {categories.map((category) => (
                                <tr
                                    key={category.id}
                                    className="border-b border-rule"
                                >
                                    <th
                                        scope="row"
                                        className="py-3 pr-4 text-left font-medium"
                                    >
                                        <span className="flex items-start gap-2">
                                            <span
                                                aria-hidden
                                                className="mt-[0.3rem] size-3 shrink-0"
                                                style={categoryFill(
                                                    category.color,
                                                )}
                                            />
                                            {category.name}
                                        </span>
                                        {category.description && (
                                            <span className="block text-xs font-normal text-ink-soft">
                                                {category.description}
                                            </span>
                                        )}
                                        <span className="mt-1 block text-xs font-normal text-ink-soft sm:hidden">
                                            {category.maxHours === null
                                                ? 'sem teto'
                                                : `teto de ${category.maxHours} h`}
                                            {' · '}
                                            {category.activitiesCount === 1
                                                ? '1 atividade'
                                                : `${category.activitiesCount} atividades`}
                                        </span>
                                    </th>
                                    <td className="hidden py-3 pr-4 text-right sm:table-cell">
                                        {category.maxHours === null
                                            ? 'sem teto'
                                            : `${category.maxHours} h`}
                                    </td>
                                    <td className="hidden py-3 pr-4 text-right sm:table-cell">
                                        {category.activitiesCount}
                                    </td>
                                    <td className="py-3 text-right">
                                        <span className="inline-flex gap-2">
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                            >
                                                <Link
                                                    href={edit(category.id)}
                                                    aria-label={`Editar ${category.name}`}
                                                >
                                                    Editar
                                                </Link>
                                            </Button>
                                            {category.activitiesCount > 0 ? (
                                                // continua focável para que o
                                                // motivo chegue ao leitor de tela
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    aria-disabled
                                                    aria-label={`Excluir ${category.name}`}
                                                    aria-describedby={`in-use-${category.id}`}
                                                    title="Categorias com atividades não podem ser excluídas"
                                                    className="cursor-not-allowed opacity-50 hover:bg-transparent"
                                                >
                                                    Excluir
                                                    <span
                                                        id={`in-use-${category.id}`}
                                                        className="sr-only"
                                                    >
                                                        Indisponível: a
                                                        categoria tem
                                                        atividades.
                                                    </span>
                                                </Button>
                                            ) : (
                                                <ConfirmDialog
                                                    title={`Excluir a categoria ${category.name}?`}
                                                    description="Ela sai do curso e do fluxograma dos alunos. Não dá para desfazer."
                                                    confirmLabel="Excluir categoria"
                                                    onConfirm={() =>
                                                        remove(category)
                                                    }
                                                >
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-label={`Excluir ${category.name}`}
                                                    >
                                                        Excluir
                                                    </Button>
                                                </ConfirmDialog>
                                            )}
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
