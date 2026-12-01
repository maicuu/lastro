import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index, store, update } from '@/routes/coordinator/categories';

type Props = {
    category: {
        id: number;
        name: string;
        description: string | null;
        maxHours: number | null;
    } | null;
};

export default function CategoryForm({ category }: Props) {
    const [uncapped, setUncapped] = useState(
        category !== null && category.maxHours === null,
    );
    const title = category ? 'Editar categoria' : 'Nova categoria';
    const action = category ? update.form(category.id) : store.form();

    return (
        <>
            <Head title={title} />
            <div className="mx-auto w-full max-w-xl px-4 py-10">
                <Link
                    href={index()}
                    className="text-sm underline underline-offset-4"
                >
                    Categorias
                </Link>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                    {title}
                </h1>
                <Form {...action} className="mt-8 grid gap-6">
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nome</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    required
                                    maxLength={60}
                                    defaultValue={category?.name}
                                />
                                <InputError message={errors.name} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="description">
                                    Descrição (opcional)
                                </Label>
                                <Input
                                    id="description"
                                    name="description"
                                    maxLength={200}
                                    defaultValue={category?.description ?? ''}
                                />
                                <InputError message={errors.description} />
                            </div>
                            <fieldset className="grid gap-3">
                                <legend className="text-sm font-medium">
                                    Teto de horas
                                </legend>
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="uncapped"
                                        checked={uncapped}
                                        onCheckedChange={(value) =>
                                            setUncapped(value === true)
                                        }
                                    />
                                    <Label htmlFor="uncapped">Sem teto</Label>
                                </div>
                                {!uncapped && (
                                    <Input
                                        name="max_hours"
                                        type="number"
                                        min={1}
                                        max={500}
                                        required
                                        aria-label="Teto em horas"
                                        defaultValue={category?.maxHours ?? ''}
                                    />
                                )}
                                <p className="text-xs text-ink-soft">
                                    Horas validadas acima do teto aparecem no
                                    fluxograma do aluno, mas não contam para a
                                    meta.
                                </p>
                                <InputError message={errors.max_hours} />
                            </fieldset>
                            <div className="flex items-center gap-4">
                                <Button type="submit" disabled={processing}>
                                    Salvar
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
