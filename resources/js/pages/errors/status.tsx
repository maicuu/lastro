import { Head, Link } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { home } from '@/routes';

const COPY: Record<number, { title: string; body: string }> = {
    403: {
        title: 'Acesso negado',
        body: 'Esta página não pertence ao seu perfil ou ao seu curso.',
    },
    404: {
        title: 'Página não encontrada',
        body: 'O endereço pode ter mudado, ou a atividade foi retirada.',
    },
    500: {
        title: 'Erro no servidor',
        body: 'Algo falhou do nosso lado. Tente de novo em instantes.',
    },
    503: { title: 'Em manutenção', body: 'O Lastro volta em instantes.' },
};

export default function ErrorStatus({ status }: { status: number }) {
    const copy = COPY[status] ?? COPY[500];

    return (
        <>
            <Head title={copy.title} />
            <main className="mx-auto flex min-h-svh w-full max-w-xl flex-col justify-center gap-6 px-6">
                <AppLogo />
                <p className="text-8xl leading-none font-semibold condensed tabular-nums">
                    {status}
                </p>
                <h1 className="text-2xl font-semibold">{copy.title}</h1>
                <p className="text-ink-soft">{copy.body}</p>
                <Link
                    href={home()}
                    className="w-fit border-b-2 border-ink pb-0.5 font-medium"
                >
                    Voltar ao início
                </Link>
            </main>
        </>
    );
}
