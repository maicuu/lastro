export function FlowChartLegend() {
    const item = 'flex items-center gap-2';

    return (
        <ul
            className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs tracking-wide text-ink-soft uppercase condensed"
            aria-label="Legenda"
        >
            <li className={item}>
                <span
                    aria-hidden
                    className="block size-3 border border-ink/70 bg-ink"
                />
                Validada
            </li>
            <li className={item}>
                <span
                    aria-hidden
                    className="block size-3 border border-dashed border-ink"
                />
                Em análise
            </li>
            <li className={item}>
                <span
                    aria-hidden
                    className="block h-3 w-5 border border-ink hatch"
                />
                Acima do teto
            </li>
            <li className={item}>
                <span
                    aria-hidden
                    className="block h-0 w-4 border-t-2 border-ink"
                />
                Teto da categoria
            </li>
        </ul>
    );
}
