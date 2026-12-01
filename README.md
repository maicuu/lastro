# Lastro

Controle de horas complementares: o aluno envia cada atividade com o comprovante, a coordenação do curso valida ou rejeita com o comprovante à vista, e o progresso é calculado respeitando o teto de horas de cada categoria.

> Reescrita, em stack atual, das regras de um sistema acadêmico de 2019 (Laravel 5.7). A instituição dos dados de demonstração ("Faculdade Serra Clara") e todos os dados são fictícios.

## Telas

As capturas abaixo usam os dados de demonstração, todos fictícios (instituição "Faculdade Serra Clara", alunos e comprovantes sintéticos).

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/02-painel-aluno.png" alt="Painel da aluna: 142 de 200 horas, fluxograma de integralização com as linhas de teto e a hachura das horas acima do teto, e a decisão nova no painel lateral" width="100%"><br>
      <sub><b>Painel do aluno.</b> O fluxograma de integralização mostra o teto de cada categoria e hachura o que passa dele; ao lado, a decisão nova e o comprovante.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/05-modo-revisao.png" alt="Modo revisão da coordenação: comprovante PDF desenhado como folha de papel e, ao lado, a frase de impacto e a coluna da categoria" width="100%"><br>
      <sub><b>Modo revisão.</b> A coordenação decide com o comprovante à vista e vê o impacto da validação na categoria antes de confirmar (atalhos V e R).</sub>
    </td>
  </tr>
</table>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/01-entrada.png" alt="Tela de entrada com o fluxograma ilustrativo e os botões de demonstração" width="100%"><br>
      <sub>Entrada: identidade, fluxograma ilustrativo e acesso de demonstração com um clique.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/03-enviar-atividade.png" alt="Formulário de envio de atividade com a prévia do impacto, mostrando horas acima do teto" width="100%"><br>
      <sub>Envio de atividade: a prévia avisa, antes do envio, quando as horas passariam do teto.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/04-fila-coordenacao.png" alt="Fila de revisão da coordenação com as matrículas aguardando aprovação" width="100%"><br>
      <sub>Fila da coordenação: comprovantes mais antigos primeiro e matrículas aguardando aprovação.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/06-revisao-rejeitar.png" alt="Modo revisão com o formulário de rejeição aberto e o motivo digitado" width="100%"><br>
      <sub>Rejeição: o motivo é obrigatório e o aluno o lê no painel dele.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/07-ficha-aluno.png" alt="Ficha de um aluno na coordenação, com o fluxograma e a categoria acima do teto" width="100%"><br>
      <sub>Ficha do aluno vista pela coordenação, com o mesmo fluxograma.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/08-alunos.png" alt="Lista de alunos do curso com a barra de progresso de cada um" width="100%"><br>
      <sub>Alunos do curso, com a barra de progresso de cada um.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/09-categorias.png" alt="Categorias do curso com teto de horas e número de atividades" width="100%"><br>
      <sub>Categorias do curso, cada uma com seu teto de horas.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/10-admin-cursos.png" alt="Administração: lista de cursos com carga exigida e coordenação" width="100%"><br>
      <sub>Administração: cursos, carga exigida e coordenação.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top" align="center">
      <img src="docs/screenshots/11-relatorio-pdf.png" alt="Primeira página do relatório em PDF do aluno, com horas por categoria, teto e lista de atividades" width="100%"><br>
      <sub>Relatório em PDF do aluno: horas por categoria, teto e atividades enviadas.</sub>
    </td>
    <td width="50%" valign="top" align="center">
      <img src="docs/screenshots/12-painel-aluno-celular.png" alt="Painel do aluno no celular, com o fluxograma em barras horizontais e a lista de atividades" width="50%"><br>
      <sub>O painel no celular: o fluxograma vira barras horizontais, uma por categoria.</sub>
    </td>
  </tr>
</table>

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
