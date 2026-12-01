# Lastro

Controle de horas complementares: o aluno envia cada atividade com o comprovante, a coordenação do curso valida ou rejeita com o comprovante à vista, e o progresso é calculado respeitando o teto de horas de cada categoria.

> Reescrita, em stack atual, de um sistema acadêmico que fiz em 2019 (Laravel 5.7). A instituição dos dados de demonstração ("Faculdade Serra Clara") e todos os dados são fictícios.

## Stack

Laravel 13 · Inertia v3 · React 19 · TypeScript · Tailwind 4 · shadcn/ui · Wayfinder · Fortify · Pest · Larastan · SQLite · dompdf

## Rodando localmente

Requisitos:

- PHP 8.4 com as extensões de praxe do Laravel (`mbstring`, `dom`/`xml`, `fileinfo`, `openssl`, `iconv`, `pdo_sqlite`), mais `gd` com FreeType (gera os comprovantes PNG sintéticos do seed) e `sockets` (testes de navegador)
- Composer 2
- Node 22 e npm

```bash
git clone https://github.com/maicuu/lastro.git
cd lastro
composer setup                 # dependências PHP e JS, .env, chave, migrations e build
php artisan migrate:fresh --seed
composer run dev               # http://127.0.0.1:8000
```

O `composer setup` pode levar alguns minutos: instala as dependências PHP e JS e compila os assets. O seed leva de 30 a 60 segundos, porque renderiza os comprovantes PDF sintéticos de cada atividade.

### Limite de upload do PHP

Os comprovantes aceitam até 10 MB, mas os limites padrão do PHP (`upload_max_filesize=2M` e `post_max_size=8M`) recusam o arquivo antes da validação da aplicação. No `php.ini` em uso (`php --ini` mostra qual é), defina:

```ini
upload_max_filesize = 10M
post_max_size = 12M
```

### Demonstração

Os botões de demonstração da tela de login só funcionam depois de `php artisan migrate:fresh --seed` (sem o seed, respondem 404) e com `LASTRO_DEMO=true` no `.env`, que já vem assim no `.env.example`.

O modo demo é só para rodar localmente: o botão de administração entra na conta do admin com um clique. Fora da sua máquina, deixe `LASTRO_DEMO=false` e `APP_DEBUG=false`.

Use os botões (aluna, coordenação, administração) ou entre com as contas abaixo, todas com a senha `password`:

| Perfil               | E-mail                  |
| -------------------- | ----------------------- |
| Aluna (142 de 200 h) | aluna@lastro.test       |
| Coordenação (ADS)    | coordenacao@lastro.test |
| Administração        | admin@lastro.test       |

Os e-mails, como o link de definição de senha de um coordenador novo, não são enviados: com `MAIL_MAILER=log` eles vão para `storage/logs/laravel.log`.

## Testes e qualidade

```bash
composer test          # Pint, PHPStan (nível 7) e Pest
npm run test:js        # matemática do fluxograma (Vitest)
npm run check          # lint e formatação do front
npm run types:check    # TypeScript
```

Fumaça de navegador (Playwright), em separado. Pare o `composer run dev` antes e, se sobrar um arquivo `public/hot`, apague-o: com ele, as páginas pedem os assets ao servidor do Vite em vez de usar o build.

```bash
npx playwright install chromium
npm run build
php artisan test tests/Browser
```

## Onde está a regra de negócio

- `app/Progress/ProgressCalculator.php`: horas que contam por categoria (com teto), total integralizado e impacto de uma validação.
- `app/Actions/`: envio de atividade, revisão e matrícula (a decisão é uma escrita condicional sobre o registro ainda pendente, então duas decisões simultâneas nunca valem as duas) e criação de coordenador.
- `app/Policies/`: quem vê o quê (o comprovante é visível só para o aluno dono e a coordenação do curso).
- `resources/js/lib/flowchart-layout.ts`: escala comum, linha de teto e hachura do fluxograma.
