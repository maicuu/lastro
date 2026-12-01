import { Head } from '@inertiajs/react';

type Props = {
    status: 'pending' | 'rejected';
    statusLabel: string;
    course: string | null;
};

export default function Waiting({ status, statusLabel, course }: Props) {
    const rejected = status === 'rejected';

    return (
        <>
            <Head title="Aguardando aprovação" />
            <section className="mx-auto w-full max-w-xl px-4 py-16">
                <p className="text-sm font-medium tracking-wide uppercase">
                    {statusLabel}
                </p>
                <h1 className="mt-2 text-2xl font-semibold">
                    {rejected
                        ? 'Sua matrícula foi recusada.'
                        : 'Sua matrícula está em análise.'}
                </h1>
                <p className="mt-4 text-muted-foreground">
                    {rejected
                        ? 'Procure a coordenação do curso para entender o motivo.'
                        : `A coordenação de ${course ?? 'seu curso'} precisa aprovar seu acesso antes do primeiro envio de atividades.`}
                </p>
            </section>
        </>
    );
}
