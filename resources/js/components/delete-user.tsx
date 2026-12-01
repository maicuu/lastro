import { Form } from '@inertiajs/react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export default function DeleteUser() {
    const passwordInput = useRef<HTMLInputElement>(null);

    return (
        <div className="space-y-6">
            <Heading
                variant="small"
                title="Excluir conta"
                description="Exclui sua conta e todos os seus dados."
            />
            <div className="space-y-4 border-2 border-ink p-4">
                <p className="text-sm">
                    <span className="font-semibold">Atenção:</span> esta ação
                    não pode ser desfeita.
                </p>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button
                            variant="outline"
                            data-test="delete-user-button"
                        >
                            Excluir conta
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-paper">
                        <DialogTitle>Excluir sua conta?</DialogTitle>
                        <DialogDescription className="text-ink-soft">
                            Ao excluir a conta, todos os seus dados são apagados
                            em definitivo. Informe sua senha para confirmar.
                        </DialogDescription>

                        <Form
                            {...ProfileController.destroy.form()}
                            options={{
                                preserveScroll: true,
                            }}
                            onError={() => passwordInput.current?.focus()}
                            resetOnSuccess
                            className="space-y-6"
                        >
                            {({ resetAndClearErrors, processing, errors }) => (
                                <>
                                    <div className="grid gap-2">
                                        <Label
                                            htmlFor="password"
                                            className="sr-only"
                                        >
                                            Senha
                                        </Label>

                                        <PasswordInput
                                            id="password"
                                            name="password"
                                            ref={passwordInput}
                                            autoComplete="current-password"
                                        />

                                        <InputError message={errors.password} />
                                    </div>

                                    <DialogFooter className="gap-2">
                                        <DialogClose asChild>
                                            <Button
                                                variant="outline"
                                                onClick={() =>
                                                    resetAndClearErrors()
                                                }
                                            >
                                                Cancelar
                                            </Button>
                                        </DialogClose>

                                        <Button disabled={processing} asChild>
                                            <button
                                                type="submit"
                                                data-test="confirm-delete-user-button"
                                            >
                                                Excluir conta
                                            </button>
                                        </Button>
                                    </DialogFooter>
                                </>
                            )}
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}
