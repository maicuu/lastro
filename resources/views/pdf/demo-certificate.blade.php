<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<style>
    @page { margin: 18mm; }
    body { font-family: 'DejaVu Sans', sans-serif; color: #15171c; }
    .frame { border: 2.5pt solid #15171c; height: 140mm; padding: 14mm 18mm; position: relative; }
    .stamp { position: absolute; top: 100mm; left: 10mm; right: 10mm; text-align: center; font-size: 30pt; font-weight: bold; color: #d5d8dd; transform: rotate(-14deg); }
    .kicker { font-size: 8pt; letter-spacing: 1.4pt; text-transform: uppercase; color: #4a4f5a; }
    h1 { font-size: 26pt; margin: 10mm 0 8mm; }
    p { font-size: 13pt; line-height: 1.5; }
</style>
</head>
<body>
<div class="frame">
    <div class="stamp">DOCUMENTO FICTÍCIO – DEMONSTRAÇÃO</div>
    <p class="kicker">{{ $institution }} · certificado de exemplo</p>
    <h1>Certificado de participação</h1>
    <p>Certificamos que <strong>{{ $name }}</strong> participou de <strong>{{ $title }}</strong>, com carga horária de <strong>{{ $hours }} horas</strong>.</p>
    <p class="kicker" style="margin-top: 14mm;">Gerado automaticamente para a demonstração do Lastro. Sem validade.</p>
</div>
</body>
</html>
