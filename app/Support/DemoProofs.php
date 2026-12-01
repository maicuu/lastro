<?php

namespace App\Support;

use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

final class DemoProofs
{
    /**
     * @return array{proof_path: string, proof_original_name: string, proof_mime: string, proof_size: int}
     */
    public function pdf(User $student, string $title, int $hours): array
    {
        $content = Pdf::loadView('pdf.demo-certificate', [
            'institution' => config('lastro.institution'),
            'name' => $student->name,
            'title' => $title,
            'hours' => $hours,
        ])->setPaper('a4', 'landscape')->setOptions(['enable_font_subsetting' => true, 'temp_dir' => PdfTempDir::path()], true)->output();

        // O dompdf deixa a árvore de frames em ciclos de referência (~5 MB por PDF); sem coletar,
        // a semente estoura o memory_limit padrão de 128 MB.
        gc_collect_cycles();

        return $this->store($student, $title, $content, 'pdf', 'application/pdf');
    }

    /**
     * @return array{proof_path: string, proof_original_name: string, proof_mime: string, proof_size: int}
     */
    public function png(User $student, string $title, int $hours): array
    {
        $image = imagecreatetruecolor(1400, 990);

        if ($image === false) {
            throw new RuntimeException('GD indisponível.');
        }

        $paper = (int) imagecolorallocate($image, 255, 255, 255);
        $ink = (int) imagecolorallocate($image, 21, 23, 28);
        $soft = (int) imagecolorallocate($image, 138, 144, 154);
        $font = base_path('vendor/dompdf/dompdf/lib/fonts/DejaVuSans.ttf');

        imagefill($image, 0, 0, $paper);
        imagesetthickness($image, 6);
        imagerectangle($image, 40, 40, 1360, 950, $ink);
        imagettftext($image, 22, 0, 100, 160, $soft, $font, 'DOCUMENTO FICTÍCIO – DEMONSTRAÇÃO');
        imagettftext($image, 44, 0, 100, 300, $ink, $font, 'Certificado de participação');
        imagettftext($image, 28, 0, 100, 420, $ink, $font, $student->name);
        imagettftext($image, 24, 0, 100, 500, $ink, $font, Str::limit($title, 60));
        imagettftext($image, 24, 0, 100, 580, $ink, $font, "Carga horária: {$hours} h");
        imagettftext($image, 18, 0, 100, 880, $soft, $font, (string) config('lastro.institution'));

        ob_start();
        imagepng($image);
        $content = (string) ob_get_clean();

        return $this->store($student, $title, $content, 'png', 'image/png');
    }

    /**
     * @return array{proof_path: string, proof_original_name: string, proof_mime: string, proof_size: int}
     */
    private function store(User $student, string $title, string $content, string $extension, string $mime): array
    {
        $path = "proofs/{$student->id}/".Str::uuid()->toString().".{$extension}";
        Storage::disk('local')->put($path, $content);

        return [
            'proof_path' => $path,
            'proof_original_name' => Str::slug($title).".{$extension}",
            'proof_mime' => $mime,
            'proof_size' => strlen($content),
        ];
    }
}
