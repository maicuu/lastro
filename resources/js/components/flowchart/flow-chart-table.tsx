import type { StudentProgress } from '@/types';

export function FlowChartTable({ progress }: { progress: StudentProgress }) {
    const cell = 'py-2 pr-4 text-right';

    return (
        <div
            role="region"
            aria-label="Horas por categoria"
            tabIndex={0}
            className="mt-4 overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
            <table className="w-full border-collapse text-sm">
                <caption className="sr-only">Horas por categoria</caption>
                <thead>
                    <tr className="border-b-2 border-ink text-left">
                        <th scope="col" className="py-2 pr-4 font-semibold">
                            Categoria
                        </th>
                        <th scope="col" className={`${cell} font-semibold`}>
                            Teto
                        </th>
                        <th scope="col" className={`${cell} font-semibold`}>
                            Validadas
                        </th>
                        <th scope="col" className={`${cell} font-semibold`}>
                            Contam
                        </th>
                        <th scope="col" className={`${cell} font-semibold`}>
                            Acima do teto
                        </th>
                        <th
                            scope="col"
                            className="py-2 text-right font-semibold"
                        >
                            Em análise
                        </th>
                    </tr>
                </thead>
                <tbody className="tabular-nums">
                    {progress.categories.map((c) => (
                        <tr key={c.id} className="border-b border-rule">
                            <th
                                scope="row"
                                className="py-2 pr-4 text-left font-medium"
                            >
                                {c.name}
                            </th>
                            <td className={cell}>
                                {c.maxHours === null ? '—' : `${c.maxHours} h`}
                            </td>
                            <td className={cell}>{c.approved} h</td>
                            <td className={cell}>{c.counted} h</td>
                            <td className={cell}>{c.excess} h</td>
                            <td className="py-2 text-right">{c.pending} h</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot className="tabular-nums">
                    <tr className="font-semibold">
                        <th scope="row" className="py-2 text-left">
                            Total
                        </th>
                        <td colSpan={2} />
                        <td className={cell}>{progress.counted} h</td>
                        <td colSpan={2} className="py-2 text-right">
                            de {progress.required} h exigidas
                        </td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
}
