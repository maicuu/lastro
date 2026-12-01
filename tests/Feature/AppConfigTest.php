<?php

it('runs in Brazilian Portuguese and São Paulo time', function () {
    expect(config('app.locale'))->toBe('pt_BR')
        ->and(config('app.timezone'))->toBe('America/Sao_Paulo')
        ->and(__('validation.required', ['attribute' => 'nome']))->toBe('O campo nome é obrigatório.');
});

it('exposes the fictitious institution and the demo flag', function () {
    expect(config('lastro.institution'))->toBe('Faculdade Serra Clara')
        ->and(config('lastro.demo'))->toBeTrue();
});
