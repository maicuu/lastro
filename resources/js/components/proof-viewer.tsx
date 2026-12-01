import { Minus, Plus } from 'lucide-react';
import type { PDFDocumentProxy, RenderTask, TextLayer } from 'pdfjs-dist';
// ?worker&url: o worker sai como um .js do build (o servidor dos testes de
// navegador só entrega .js inteiro; .mjs chegava cortado)
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?worker&url';
import { useEffect, useRef, useState } from 'react';
import { useElementSize } from '@/hooks/use-element-size';
import { cn } from '@/lib/utils';
import type { ActivityItem } from '@/types';

/** fatores de zoom sobre o "ajustado à largura" */
const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2];

/**
 * Documentos já abertos, por URL: reabrir o mesmo comprovante (voltar a uma
 * atividade, girar a tela, reabrir a folha no celular) não baixa nem
 * interpreta o PDF de novo. Guarda os últimos poucos.
 */
const opened = new Map<string, Promise<PDFDocumentProxy>>();
const KEEP = 6;

function openPdf(url: string): Promise<PDFDocumentProxy> {
    const cached = opened.get(url);

    if (cached) {
        return cached;
    }

    const loading = import('pdfjs-dist').then((pdfjs) => {
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

        return pdfjs.getDocument({ url }).promise;
    });
    // falhou: some do cache para a próxima tentativa
    loading.catch(() => opened.delete(url));
    opened.set(url, loading);

    if (opened.size > KEEP) {
        const [oldest, doc] = opened.entries().next().value!;
        opened.delete(oldest);
        void doc.then((d) => d.loadingTask.destroy()).catch(() => undefined);
    }

    return loading;
}

type Props = {
    proof: ActivityItem['proof'];
    className?: string;
    /** link "Abrir em nova aba" na barra (o painel do aluno já tem o seu) */
    openLink?: boolean;
};

export function ProofViewer({ proof, className, openLink = true }: Props) {
    if (proof.isImage) {
        return (
            <img
                src={proof.url}
                alt={`Comprovante: ${proof.name}`}
                className={cn('h-full w-full object-contain', className)}
            />
        );
    }

    return (
        <PdfProof
            key={proof.url}
            url={proof.url}
            name={proof.name}
            openLink={openLink}
            className={className}
        />
    );
}

type PdfState =
    | { status: 'loading' }
    | { status: 'error' }
    | { status: 'ready'; doc: PDFDocumentProxy };

/**
 * PDF desenhado pelo pdf.js, página a página, como folhas brancas sobre a
 * área neutra: nada do visualizador escuro do navegador, e o foco nunca entra
 * num iframe (os atalhos da revisão continuam valendo).
 */
function PdfProof({
    url,
    name,
    openLink,
    className,
}: {
    url: string;
    name: string;
    openLink: boolean;
    className?: string;
}) {
    const [state, setState] = useState<PdfState>({ status: 'loading' });
    const [zoom, setZoom] = useState(ZOOMS.indexOf(1));
    const [page, setPage] = useState(1);
    const [measure, size] = useElementSize<HTMLDivElement>();
    const scroller = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let cancelled = false;

        openPdf(url).then(
            (doc) => !cancelled && setState({ status: 'ready', doc }),
            () => !cancelled && setState({ status: 'error' }),
        );

        return () => {
            cancelled = true;
        };
    }, [url]);

    const pages = state.status === 'ready' ? state.doc.numPages : 0;

    // a página "atual" é a que ocupa o terço de cima da área visível
    const trackPage = () => {
        const area = scroller.current;

        if (!area) {
            return;
        }

        const mark = area.scrollTop + area.clientHeight / 3;
        let current = 1;

        area.querySelectorAll<HTMLElement>('[data-pdf-page]').forEach(
            (sheet) => {
                if (sheet.offsetTop <= mark) {
                    current = Number(sheet.dataset.pdfPage);
                }
            },
        );

        setPage(current);
    };

    const control =
        'inline-flex size-7 items-center justify-center text-ink hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink disabled:opacity-40';

    return (
        <div className={cn('flex h-full flex-col bg-muted', className)}>
            <div
                role="toolbar"
                aria-label={`Comprovante ${name}`}
                className="flex items-center gap-3 border-b border-rule bg-paper px-3 py-1 text-xs condensed tabular-nums"
            >
                <span>{pages > 0 ? `Página ${page} de ${pages}` : 'PDF'}</span>
                <span className="ml-auto flex items-center gap-1">
                    <button
                        type="button"
                        className={control}
                        onClick={() => setZoom((z) => Math.max(0, z - 1))}
                        disabled={zoom === 0 || pages === 0}
                        aria-label="Diminuir o zoom"
                    >
                        <Minus className="size-3.5" aria-hidden />
                    </button>
                    <span className="w-10 text-center" aria-live="polite">
                        {Math.round(ZOOMS[zoom] * 100)}%
                    </span>
                    <button
                        type="button"
                        className={control}
                        onClick={() =>
                            setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))
                        }
                        disabled={zoom === ZOOMS.length - 1 || pages === 0}
                        aria-label="Aumentar o zoom"
                    >
                        <Plus className="size-3.5" aria-hidden />
                    </button>
                </span>
                {openLink && (
                    <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline underline-offset-4"
                    >
                        Abrir em nova aba
                    </a>
                )}
            </div>
            <div
                ref={scroller}
                onScroll={trackPage}
                className="relative min-h-0 flex-1 overflow-auto p-4"
            >
                <div ref={measure} className="w-full">
                    {state.status === 'loading' && (
                        <p className="py-10 text-center text-sm text-ink-soft">
                            Carregando o comprovante…
                        </p>
                    )}
                    {state.status === 'error' && (
                        <p className="py-10 text-center text-sm">
                            Não foi possível mostrar este PDF aqui.{' '}
                            <a
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="underline underline-offset-4"
                            >
                                Abrir em nova aba
                            </a>
                        </p>
                    )}
                    {state.status === 'ready' && size.width > 0 && (
                        <div className="flex w-max min-w-full flex-col items-center gap-4">
                            {Array.from({ length: pages }, (_, index) => (
                                <PdfPage
                                    key={index}
                                    doc={state.doc}
                                    number={index + 1}
                                    pages={pages}
                                    width={size.width * ZOOMS[zoom]}
                                    name={name}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function PdfPage({
    doc,
    number,
    pages,
    width,
    name,
}: {
    doc: PDFDocumentProxy;
    number: number;
    pages: number;
    width: number;
    name: string;
}) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const text = useRef<HTMLDivElement>(null);
    const [drawn, setDrawn] = useState(false);

    useEffect(() => {
        let task: RenderTask | null = null;
        let layer: TextLayer | null = null;
        let cancelled = false;

        void (async () => {
            const [pdfjs, page] = await Promise.all([
                import('pdfjs-dist'),
                doc.getPage(number),
            ]);

            if (cancelled || !canvas.current || !text.current) {
                return;
            }

            // a folha, com o fio de 1 px, ocupa a largura disponível
            const base = page.getViewport({ scale: 1 });
            const viewport = page.getViewport({
                scale: Math.max(width - 2, 50) / base.width,
            });
            const ratio = window.devicePixelRatio || 1;
            const target = canvas.current;

            target.width = Math.floor(viewport.width * ratio);
            target.height = Math.floor(viewport.height * ratio);
            target.style.width = `${Math.floor(viewport.width)}px`;
            target.style.height = `${Math.floor(viewport.height)}px`;

            task = page.render({
                canvas: target,
                viewport,
                transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0],
            });

            // o texto de verdade, transparente e na mesma escala do canvas
            // (em px de CSS): dá para selecionar, buscar com Ctrl+F e ler com
            // leitor de tela
            const container = text.current;
            container.replaceChildren();
            container.style.setProperty(
                '--total-scale-factor',
                String(viewport.scale),
            );
            layer = new pdfjs.TextLayer({
                textContentSource: page.streamTextContent(),
                container,
                viewport,
            });

            try {
                await Promise.all([task.promise, layer.render()]);
                setDrawn(true);
            } catch {
                // desenho cancelado por um novo tamanho: o próximo assume
            }
        })();

        return () => {
            cancelled = true;
            task?.cancel();
            layer?.cancel();
        };
    }, [doc, number, width]);

    return (
        <div
            data-pdf-page={number}
            data-drawn={drawn || undefined}
            role="group"
            aria-label={`Página ${number} de ${pages} do comprovante ${name}`}
            className="relative border border-rule bg-paper"
            style={drawn ? undefined : { width, minHeight: 200 }}
        >
            <canvas ref={canvas} aria-hidden className="block" />
            <div ref={text} className="pdf-text" />
        </div>
    );
}
