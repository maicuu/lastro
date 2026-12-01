import { Form, Head, usePage } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { login as demoLogin } from '@/routes/demo';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

const DEMO_ACCOUNTS = [
    { role: 'aluno', label: 'Aluna', hint: '142 de 200 h · uma decisão nova' },
    { role: 'coordenacao', label: 'Coordenação', hint: 'fila de comprovantes' },
    { role: 'admin', label: 'Administração', hint: 'cursos e coordenadores' },
] as const;

export default function Login({ status, canResetPassword }: Props) {
    const { demo } = usePage().props;

    return (
        <>
            <Head title="Entrar" />

            {demo && (
                <section
                    aria-labelledby="demo-title"
                    className="mb-8 border-2 border-ink p-4"
                >
                    <h2
                        id="demo-title"
                        className="text-xs font-semibold tracking-[0.14em] uppercase condensed"
                    >
                        Demonstração · entre com um clique
                    </h2>
                    <div className="mt-3 grid gap-2">
                        {DEMO_ACCOUNTS.map((account) => (
                            <Form
                                key={account.role}
                                {...demoLogin.form({ role: account.role })}
                            >
                                {({ processing }) => (
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex w-full items-baseline justify-between gap-3 border border-ink px-3 py-2 text-left transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60"
                                    >
                                        <span className="font-semibold">
                                            {account.label}
                                        </span>
                                        <span className="text-xs condensed">
                                            {account.hint}
                                        </span>
                                    </button>
                                )}
                            </Form>
                        ))}
                    </div>
                </section>
            )}

            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-5">
                            <div className="grid gap-2">
                                <Label htmlFor="email">E-mail</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                />
                                <InputError message={errors.email} />
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Senha</Label>
                                    {canResetPassword && (
                                        <TextLink
                                            href={request()}
                                            className="ml-auto text-sm"
                                        >
                                            Esqueci minha senha
                                        </TextLink>
                                    )}
                                </div>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    autoComplete="current-password"
                                />
                                <InputError message={errors.password} />
                            </div>
                            <div className="flex items-center gap-3">
                                <Checkbox id="remember" name="remember" />
                                <Label htmlFor="remember">
                                    Manter conectado
                                </Label>
                            </div>
                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing}
                                data-test="login-button"
                            >
                                {processing && <Spinner />}
                                Entrar
                            </Button>
                        </div>
                        <p className="text-center text-sm text-ink-soft">
                            É aluno e ainda não tem conta?{' '}
                            <TextLink href={register()}>Cadastre-se</TextLink>
                        </p>
                    </>
                )}
            </Form>

            {status && (
                <p className="mt-4 text-center text-sm font-medium">{status}</p>
            )}
        </>
    );
}

Login.layout = {
    title: 'Entrar no Lastro',
    description: 'Use o e-mail e a senha da sua conta.',
};
