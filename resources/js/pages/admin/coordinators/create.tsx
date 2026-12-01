import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index, store } from '@/routes/admin/coordinators';

export default function CreateCoordinator() {
    return (
        <>
            <Head title="Novo coordenador" />
            <div className="mx-auto w-full max-w-xl px-4 py-10">
                <Link
                    href={index()}
                    className="text-sm underline underline-offset-4"
                >
                    Coordenadores
                </Link>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                    Novo coordenador
                </h1>
                <p className="mt-2 text-ink-soft">
                    A pessoa recebe por e-mail um link para definir a própria
                    senha.
                </p>
                <Form {...store.form()} className="mt-8 grid gap-6">
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nome</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    required
                                    maxLength={120}
                                />
                                <InputError message={errors.name} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="email">E-mail</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                />
                                <InputError message={errors.email} />
                            </div>
                            <div className="flex items-center gap-4">
                                <Button type="submit" disabled={processing}>
                                    Criar e enviar link
                                </Button>
                                <Link
                                    href={index()}
                                    className="text-sm underline underline-offset-4"
                                >
                                    Cancelar
                                </Link>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}
