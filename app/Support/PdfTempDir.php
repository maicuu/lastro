<?php

namespace App\Support;

use RuntimeException;

final class PdfTempDir
{
    /**
     * Diretório temporário do dompdf, dentro de storage.
     *
     * O `php artisan serve` do Windows não repassa TEMP/TMP ao `php -S` filho; aí
     * `sys_get_temp_dir()` não é gravável, `tempnam()` devolve false e o dompdf quebra
     * ao subsetar fontes ("Path must not be empty").
     *
     * O Cpdf copia o diretório quando o canvas é criado, junto com o objeto Dompdf; mudar só a
     * opção depois (`setOption`) não chega a ele. Por isso quem usa isto passa por `setOptions`
     * (com `true` para manter a config do pacote), que recria o canvas com o diretório novo.
     */
    public static function path(): string
    {
        $path = storage_path('app/dompdf-tmp');

        if (! is_dir($path) && ! @mkdir($path, 0775, true) && ! is_dir($path)) {
            throw new RuntimeException("Não foi possível criar o diretório temporário do PDF: {$path}");
        }

        return $path;
    }
}
