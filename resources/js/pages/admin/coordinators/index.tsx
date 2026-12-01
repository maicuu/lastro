import { Head, Link } from '@inertiajs/react';
import { create } from '@/routes/admin/coordinators';

type Row = { id: number; name: string; email: string; course: string | null };

export default function Coordinators({
    coordinators,
}: {
    coordinators: Row[];
}) {
    return (
        <>
            <Head title="Coordenadores" />
            <div className="mx-auto w-full max-w-5xl px-4 py-8">
                <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Coordenadores
                    </h1>
                    <Link
                        href={create()}
                        className="inline-flex h-10 items-center bg-ink px-4 font-medium text-paper hover:bg-ink/85"
                    >
                        Novo coordenador
                    </Link>
                </header>
                {coordinators.length === 0 ? (
                    <p className="py-8 text-ink-soft">
                        Nenhum coordenador cadastrado.
                    </p>
                ) : (
                    <ul className="divide-y divide-rule">
                        {coordinators.map((coordinator) => (
                            <li
                                key={coordinator.id}
                                className="grid gap-1 py-3 sm:grid-cols-[1fr_1fr] sm:items-center"
                            >
                                <span>
                                    <span className="block font-medium">
                                        {coordinator.name}
                                    </span>
                                    <span className="block text-xs text-ink-soft condensed">
                                        {coordinator.email}
                                    </span>
                                </span>
                                <span className="text-sm">
                                    {coordinator.course ?? (
                                        <span className="text-ink-soft">
                                            sem curso vinculado
                                        </span>
                                    )}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}
