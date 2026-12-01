import { Link, usePage } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { FlowChart } from '@/components/flowchart/flow-chart';
import { specimenActivities, specimenProgress } from '@/lib/specimen';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthLastroLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { institution } = usePage().props;

    return (
        <div className="grid min-h-svh lg:grid-cols-[minmax(0,7fr)_minmax(420px,5fr)]">
            <aside className="hidden flex-col justify-between border-r-2 border-ink bg-paper p-10 lg:flex">
                <Link
                    href={home()}
                    aria-label="Lastro, início"
                    className="w-fit"
                >
                    <AppLogo />
                </Link>
                <div>
                    <p className="max-w-xl text-4xl leading-tight font-semibold tracking-tight">
                        Cada hora complementar tem lastro num comprovante
                        validado.
                    </p>
                    <div className="mt-10 max-w-2xl">
                        <FlowChart
                            progress={specimenProgress}
                            activities={specimenActivities}
                            height={300}
                            decorative
                        />
                    </div>
                    <p className="mt-4 text-xs tracking-[0.14em] text-ink-soft uppercase condensed">
                        Exemplo ilustrativo · 142 de 200 h integralizadas · 12 h
                        acima do teto em Extensão
                    </p>
                </div>
                <p className="text-xs tracking-[0.14em] text-ink-soft uppercase condensed">
                    {institution} · instituição fictícia de demonstração
                </p>
            </aside>
            <main className="flex flex-col justify-center px-6 py-10 sm:px-12">
                <div className="mx-auto w-full max-w-sm">
                    <Link
                        href={home()}
                        aria-label="Lastro, início"
                        className="mb-10 inline-block lg:hidden"
                    >
                        <AppLogo />
                    </Link>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-2 text-sm text-ink-soft">
                            {description}
                        </p>
                    )}
                    <div className="mt-8">{children}</div>
                </div>
            </main>
        </div>
    );
}
