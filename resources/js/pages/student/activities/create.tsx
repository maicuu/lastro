import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { NativeSelect } from '@/components/native-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { describeImpact, impactPreview } from '@/lib/impact';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes/student';
import { store } from '@/routes/student/activities';
import type { CategoryProgress } from '@/types';

type Props = { categories: CategoryProgress[] };

export default function CreateActivity({ categories }: Props) {
    const [categoryId, setCategoryId] = useState<number | null>(null);
    const [hours, setHours] = useState(0);
    const category = categories.find((c) => c.id === categoryId) ?? null;
    // a prévia só fala de um número que o envio aceitaria (inteiro de 1 a 500)
    const validHours = Number.isInteger(hours) && hours >= 1 && hours <= 500;
    const impact =
        category && validHours ? impactPreview(category, hours) : null;

    return (
        <>
            <Head title="Enviar atividade" />
            <div className="mx-auto w-full max-w-2xl px-4 py-10">
                <h1 className="text-3xl font-semibold tracking-tight text-balance">
                    Enviar atividade
                </h1>
                <p className="mt-2 text-ink-soft">
                    O comprovante fica visível só para você e para a coordenação
                    do seu curso.
                </p>

                {categories.length === 0 ? (
                    <p className="mt-8 border border-dashed border-rule p-6 text-sm text-ink-soft">
                        Seu curso ainda não tem categorias cadastradas. Fale com
                        a coordenação antes de enviar.
                    </p>
                ) : (
                    <Form
                        {...store.form()}
                        disableWhileProcessing
                        className="mt-8 grid gap-6"
                    >
                        {({ processing, errors, progress }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label htmlFor="title">Título</Label>
                                    <Input
                                        id="title"
                                        name="title"
                                        required
                                        minLength={3}
                                        maxLength={150}
                                        placeholder="Ex.: Monitoria de Cálculo I"
                                        aria-invalid={
                                            errors.title ? true : undefined
                                        }
                                        aria-describedby={
                                            errors.title
                                                ? 'title-error'
                                                : undefined
                                        }
                                    />
                                    <InputError
                                        id="title-error"
                                        message={errors.title}
                                    />
                                </div>

                                <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
                                    <div className="grid gap-2">
                                        <Label htmlFor="activity_category_id">
                                            Categoria
                                        </Label>
                                        <NativeSelect
                                            id="activity_category_id"
                                            name="activity_category_id"
                                            required
                                            defaultValue=""
                                            aria-invalid={
                                                errors.activity_category_id
                                                    ? true
                                                    : undefined
                                            }
                                            aria-describedby={
                                                errors.activity_category_id
                                                    ? 'category-error'
                                                    : undefined
                                            }
                                            onChange={(event) =>
                                                setCategoryId(
                                                    Number(event.target.value),
                                                )
                                            }
                                        >
                                            <option value="" disabled>
                                                Selecione
                                            </option>
                                            {categories.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name} ·{' '}
                                                    {c.maxHours === null
                                                        ? 'sem teto'
                                                        : `teto ${c.maxHours} h, ${c.counted} h contam`}
                                                </option>
                                            ))}
                                        </NativeSelect>
                                        <InputError
                                            id="category-error"
                                            message={
                                                errors.activity_category_id
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="hours">Horas</Label>
                                        <Input
                                            id="hours"
                                            name="hours"
                                            type="number"
                                            required
                                            min={1}
                                            max={500}
                                            inputMode="numeric"
                                            className="tabular-nums"
                                            aria-invalid={
                                                errors.hours ? true : undefined
                                            }
                                            aria-describedby={
                                                errors.hours
                                                    ? 'hours-error'
                                                    : undefined
                                            }
                                            onChange={(event) =>
                                                setHours(
                                                    Number(
                                                        event.target.value,
                                                    ) || 0,
                                                )
                                            }
                                        />
                                        <InputError
                                            id="hours-error"
                                            message={errors.hours}
                                        />
                                    </div>
                                </div>

                                <div
                                    aria-live="polite"
                                    className="flex min-h-6 items-start gap-3 text-sm tabular-nums"
                                >
                                    {impact && category && (
                                        <>
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    'mt-1 h-3 shrink-0 border border-ink',
                                                    // o envio entra em análise:
                                                    // tracejada; hachura (larga,
                                                    // como na legenda) só se
                                                    // algo passar do teto
                                                    impact.wouldExceed === 0
                                                        ? 'w-3 border-dashed'
                                                        : 'w-5 hatch',
                                                )}
                                            />
                                            <p>
                                                {describeImpact(
                                                    impact,
                                                    category.name,
                                                )}
                                            </p>
                                        </>
                                    )}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="proof">Comprovante</Label>
                                    <Input
                                        id="proof"
                                        name="proof"
                                        type="file"
                                        required
                                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                                        aria-invalid={
                                            errors.proof ? true : undefined
                                        }
                                        aria-describedby={
                                            errors.proof
                                                ? 'proof-hint proof-error'
                                                : 'proof-hint'
                                        }
                                    />
                                    <p
                                        id="proof-hint"
                                        className="text-xs text-ink-soft"
                                    >
                                        PDF, JPG, PNG ou WEBP, até 10 MB.
                                    </p>
                                    <InputError
                                        id="proof-error"
                                        message={errors.proof}
                                    />
                                    {progress && (
                                        <progress
                                            value={progress.percentage}
                                            max={100}
                                            className="h-1 w-full accent-ink"
                                            aria-label="Enviando comprovante"
                                        />
                                    )}
                                </div>

                                <div className="flex items-center gap-4">
                                    <Button type="submit" disabled={processing}>
                                        {processing && <Spinner />}
                                        Enviar para análise
                                    </Button>
                                    <Link
                                        href={dashboard()}
                                        className="inline-flex min-h-9 items-center text-sm underline underline-offset-4"
                                    >
                                        Cancelar
                                    </Link>
                                </div>
                            </>
                        )}
                    </Form>
                )}
            </div>
        </>
    );
}
