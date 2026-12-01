import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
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

type Props = {
    /** o botão que abre a confirmação */
    children: ReactElement;
    title: string;
    description: ReactNode;
    confirmLabel: string;
    onConfirm: () => void;
};

/**
 * Confirmação de uma ação que não se desfaz. O foco abre em "Cancelar" e volta
 * para o botão de origem ao fechar.
 */
export function ConfirmDialog({
    children,
    title,
    description,
    confirmLabel,
    onConfirm,
}: Props) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="bg-paper sm:max-w-md">
                <DialogTitle className="leading-snug">{title}</DialogTitle>
                <DialogDescription className="text-ink-soft">
                    {description}
                </DialogDescription>
                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="outline">Cancelar</Button>
                    </DialogClose>
                    <Button
                        onClick={() => {
                            setOpen(false);
                            onConfirm();
                        }}
                    >
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
