import { Form, Head, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { NativeSelect } from '@/components/native-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { create as createCoordinator } from '@/routes/admin/coordinators';
import { index, store, update } from '@/routes/admin/courses';

type Props = {
    course: {
        id: number;
        name: string;
        requiredHours: number;
        coordinatorId: number | null;
    } | null;
    coordinators: { id: number; name: string; email: string }[];
};

export default function CourseForm({ course, coordinators }: Props) {
    const title = course ? 'Editar curso' : 'Novo curso';
    const action = course ? update.form(course.id) : store.form();

    return (
        <>
            <Head title={title} />
            <div className="mx-auto w-full max-w-xl px-4 py-10">
                <Link
                    href={index()}
                    className="text-sm underline underline-offset-4"
                >
                    Cursos
                </Link>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                    {title}
                </h1>
                <Form {...action} className="mt-8 grid gap-6">
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nome do curso</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    required
                                    maxLength={120}
                                    defaultValue={course?.name}
                                />
                                <InputError message={errors.name} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="required_hours">
                                    Carga horária exigida (horas)
                                </Label>
                                <Input
                                    id="required_hours"
                                    name="required_hours"
                                    type="number"
                                    min={1}
                                    max={2000}
                                    required
                                    defaultValue={course?.requiredHours}
                                />
                                <InputError message={errors.required_hours} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="coordinator_id">
                                    Coordenação
                                </Label>
                                <NativeSelect
                                    id="coordinator_id"
                                    name="coordinator_id"
                                    defaultValue={course?.coordinatorId ?? ''}
                                >
                                    <option value="">
                                        Sem coordenação por enquanto
                                    </option>
                                    {coordinators.map((coordinator) => (
                                        <option
                                            key={coordinator.id}
                                            value={coordinator.id}
                                        >
                                            {coordinator.name} ·{' '}
                                            {coordinator.email}
                                        </option>
                                    ))}
                                </NativeSelect>
                                <p className="text-xs text-ink-soft">
                                    Só aparecem coordenadores sem curso.{' '}
                                    <Link
                                        href={createCoordinator()}
                                        className="underline"
                                    >
                                        Criar coordenador
                                    </Link>
                                </p>
                                <InputError message={errors.coordinator_id} />
                            </div>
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
