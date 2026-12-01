const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
});

export function formatDate(iso: string | null): string {
    return iso ? dateFormatter.format(new Date(iso)) : '—';
}
