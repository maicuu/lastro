<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Relatório de horas complementares · {{ $student->name }}</title>
<style>
    @page { margin: 24mm 18mm 22mm; }
    body { font-family: 'DejaVu Sans', sans-serif; font-size: 9.5pt; color: #15171c; }
    h1 { font-size: 17pt; margin: 1mm 0 1mm; }
    .rule { border-top: 1.5pt solid #15171c; margin: 5mm 0 4mm; }
    .total { font-size: 26pt; font-weight: bold; }
    .muted { color: #4a4f5a; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; font-size: 7.5pt; text-transform: uppercase; letter-spacing: .6pt; border-bottom: 1.2pt solid #15171c; padding: 2mm 1mm; }
    td { padding: 2mm 1mm; border-bottom: .5pt solid #d5d8dd; vertical-align: top; }
    .num { text-align: right; white-space: nowrap; }
    /* o dompdf não quebra palavras longas (título, URL no motivo): layout fixo com larguras explícitas */
    table.activities { table-layout: fixed; }
    table.activities td { word-wrap: break-word; }
    .bar { position: relative; height: 3.6mm; background: #f1f2f4; margin-top: 1mm; }
    .fill { position: absolute; left: 0; top: 0; bottom: 0; }
    .cap { position: absolute; top: -1.2mm; bottom: -1.2mm; border-left: 1.2pt solid #15171c; }
    .nowrap { white-space: nowrap; }
    .status { white-space: nowrap; padding-right: 5mm; }
    .strike { text-decoration: line-through; }
    .excess { position: absolute; top: 0; bottom: 0; border: .8pt solid #15171c; background: #ffffff; }
    h2 { font-size: 11pt; margin: 0 0 2mm; }
    .legend { font-size: 7.5pt; color: #4a4f5a; margin: 3mm 0 0; }
    footer { position: fixed; bottom: -13mm; left: 0; right: 0; font-size: 7pt; color: #4a4f5a; }
    .page:after { content: counter(page); }
</style>
</head>
<body>
<footer>Emitido em {{ $issuedAt->format('d/m/Y H:i') }} · Lastro · {{ $institution }} (instituição fictícia de demonstração) · página <span class="page"></span></footer>

<h1>Relatório de horas complementares</h1>
<p style="margin: 0;"><strong>{{ $student->name }}</strong> · matrícula {{ $enrollment->registration_number }}</p>
<p class="muted" style="margin: 0;">{{ $institution }} · {{ $enrollment->course->name }}</p>

<div class="rule"></div>
<p>
    <span class="total">{{ $progress->counted }} h</span>
    <span class="muted">integralizadas de {{ $progress->required }} h · {{ $progress->completed ? 'carga concluída' : 'faltam '.$progress->remaining.' h' }}</span>
</p>

<table>
    <thead>
        <tr>
            <th>Categoria</th>
            <th style="width: 42%">Validadas e teto</th>
            <th class="num">Contam</th>
            <th class="num">Acima do teto</th>
            <th class="num">Em análise</th>
        </tr>
    </thead>
    <tbody>
    @foreach ($progress->categories as $category)
        <tr>
            <td>{{ $category->name }}<br><span class="muted">{{ $category->maxHours === null ? 'sem teto' : 'teto '.$category->maxHours.' h' }}</span></td>
            <td>
                <div class="bar">
                    <div class="fill" style="width: {{ round($category->counted / $scale * 100, 2) }}%; background: {{ $category->color->hex() }};"></div>
                    @if ($category->excess > 0)
                        <div class="excess" style="left: {{ round($category->counted / $scale * 100, 2) }}%; width: {{ round($category->excess / $scale * 100, 2) }}%;"></div>
                    @endif
                    @if ($category->maxHours !== null)
                        <div class="cap" style="left: {{ round($category->maxHours / $scale * 100, 2) }}%;"></div>
                    @endif
                </div>
            </td>
            <td class="num">{{ $category->counted }} h</td>
            <td class="num">{{ $category->excess }} h</td>
            <td class="num">{{ $category->pending }} h</td>
        </tr>
    @endforeach
    </tbody>
</table>
<p class="legend">Barra cheia: horas validadas que contam. Barra vazada: horas acima do teto, que não contam. Traço: teto da categoria.</p>

<div class="rule"></div>
<h2>Atividades enviadas</h2>
<table class="activities">
    <thead>
        <tr><th style="width: 38%">Atividade</th><th style="width: 20%">Categoria</th><th class="num" style="width: 9%">Horas</th><th class="status" style="width: 17%">Situação</th><th class="nowrap" style="width: 16%">Enviada em</th></tr>
    </thead>
    <tbody>
    @forelse ($activities as $activity)
        <tr>
            <td>
                <span class="{{ $activity->status->value === 'rejected' ? 'strike' : '' }}">{{ $activity->title }}</span>
                @if ($activity->rejection_reason)<br><span class="muted">Motivo: {{ $activity->rejection_reason }}</span>@endif
            </td>
            <td>{{ $activity->category->name }}</td>
            <td class="num">{{ $activity->hours }} h</td>
            <td class="status">{{ $activity->status->label() }}</td>
            <td class="nowrap">{{ $activity->created_at?->format('d/m/Y') }}</td>
        </tr>
    @empty
        <tr><td colspan="5" class="muted">Nenhuma atividade enviada.</td></tr>
    @endforelse
    </tbody>
</table>
</body>
</html>
