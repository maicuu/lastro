<?php

namespace Database\Seeders;

use App\Enums\ActivityStatus;
use App\Enums\EnrollmentStatus;
use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use App\Support\DemoProofs;
use Carbon\CarbonInterface;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

final class DemoSeeder extends Seeder
{
    /**
     * Títulos plausíveis por categoria, com a carga horária típica de cada um.
     *
     * @var array<string, list<array{0: string, 1: int}>>
     */
    private const POOLS = [
        'Ensino' => [
            ['Monitoria de Cálculo I', 40], ['Curso online de Python', 20], ['Minicurso de Excel avançado', 8],
            ['Monitoria de Estatística', 30], ['Curso de inglês instrumental', 30], ['Minicurso de oratória', 6],
            ['Disciplina optativa de Libras', 30], ['Tutoria de calouros', 12],
        ],
        'Pesquisa' => [
            ['Iniciação científica: relatório final', 30], ['Pôster na mostra científica', 8],
            ['Grupo de estudos em ciência de dados', 16], ['Artigo no Congresso de Iniciação Científica', 20],
            ['Resumo expandido em evento regional', 10], ['Revisão sistemática orientada', 20],
        ],
        'Extensão' => [
            ['Oficina de robótica em escola municipal', 20], ['Informática para a terceira idade', 30],
            ['Mutirão de manutenção de computadores', 12], ['Feira de ciências em escola estadual', 8],
            ['Consultoria para microempreendedores', 30], ['Projeto de educação financeira', 16],
        ],
        'Cultura e Esporte' => [
            ['Maratona de programação regional', 12], ['Torneio universitário de xadrez', 8],
            ['Hackathon de dados abertos', 16], ['Coral da faculdade', 20],
            ['Jogos universitários: futsal', 16], ['Mostra de cinema da semana cultural', 4],
        ],
        'Representação Estudantil' => [
            ['Representante de turma', 10], ['Gestão do centro acadêmico', 20],
            ['Representação discente no colegiado', 10], ['Comissão da semana acadêmica', 12],
        ],
        'Visitas Técnicas' => [
            ['Visita técnica a montadora de veículos', 8], ['Visita técnica a usina de reciclagem', 6],
            ['Visita técnica ao porto', 8], ['Visita técnica a fábrica de alimentos', 6],
        ],
    ];

    /** @var array<string, int> próxima posição de cada lista (por aluno), para ele não repetir títulos */
    private array $cursor = [];

    public function __construct(private readonly DemoProofs $proofs) {}

    public function run(): void
    {
        Storage::disk('local')->deleteDirectory('proofs');
        fake()->seed(2026);

        User::factory()->admin()->create(['name' => 'Administração Lastro', 'email' => 'admin@lastro.test']);
        $helena = User::factory()->coordinator()->create(['name' => 'Profa. Helena Duarte', 'email' => 'coordenacao@lastro.test']);
        $carlos = User::factory()->coordinator()->create(['name' => 'Prof. Carlos Menezes', 'email' => 'coordenacao-ep@lastro.test']);

        $ads = Course::create(['name' => 'Análise e Desenvolvimento de Sistemas', 'required_hours' => 200, 'coordinator_id' => $helena->id]);
        $ep = Course::create(['name' => 'Engenharia de Produção', 'required_hours' => 240, 'coordinator_id' => $carlos->id]);

        $adsCategories = $this->categories($ads, [
            ['Ensino', 'Monitorias, cursos e disciplinas extras.', 80],
            ['Pesquisa', 'Iniciação científica e publicações.', 60],
            ['Extensão', 'Projetos com a comunidade.', 60],
            ['Cultura e Esporte', 'Eventos culturais e competições.', 40],
            ['Representação Estudantil', 'Centro acadêmico e colegiados.', 20],
        ]);
        $epCategories = $this->categories($ep, [
            ['Ensino', null, 90],
            ['Pesquisa', null, 80],
            ['Extensão', null, 80],
            ['Visitas Técnicas', 'Visitas a empresas e plantas industriais.', null],
        ]);

        $this->ana($ads, $adsCategories);
        $this->cohort($ads, $adsCategories, 9, completedIndex: 0);
        $this->cohort($ep, $epCategories, 3, completedIndex: null);

        foreach (['Rafael Nogueira', 'Larissa Prado'] as $index => $name) {
            $user = User::factory()->student()->create(['name' => $name, 'email' => Str::slug($name, '.').'@lastro.test']);
            Enrollment::create([
                'user_id' => $user->id,
                'course_id' => $ads->id,
                'registration_number' => sprintf('20269%06d', $index),
                'status' => EnrollmentStatus::Pending,
            ]);
        }
    }

    /**
     * @param  array<string, ActivityCategory>  $c
     */
    private function ana(Course $course, array $c): void
    {
        $ana = User::factory()->student()->create(['name' => 'Ana Beatriz Rocha', 'email' => 'aluna@lastro.test']);
        $this->enroll($ana, $course, '20241000001');

        $this->activity($ana, $c['Ensino'], 'Monitoria de Algoritmos', 40, ActivityStatus::Approved, 300);
        $this->activity($ana, $c['Ensino'], 'Curso online de Git e GitHub', 12, ActivityStatus::Approved, 240, png: true);
        $this->activity($ana, $c['Pesquisa'], 'Iniciação científica: relatório parcial', 30, ActivityStatus::Approved, 200);
        $this->activity($ana, $c['Extensão'], 'Oficina de programação em escola pública', 40, ActivityStatus::Approved, 150);
        $this->activity($ana, $c['Extensão'], 'Mutirão de inclusão digital', 32, ActivityStatus::Approved, 90);
        $this->activity(
            $ana, $c['Ensino'], 'Certificado de curso de inglês', 20, ActivityStatus::Rejected, 30,
            reason: 'Comprovante sem assinatura da instituição emissora. Envie a versão assinada.',
            seen: false,
        );
        $this->activity($ana, $c['Ensino'], 'Palestra: segurança em APIs', 4, ActivityStatus::Pending, 5);
        $this->activity($ana, $c['Cultura e Esporte'], 'Hackathon da semana acadêmica', 16, ActivityStatus::Pending, 2, png: true);
    }

    /**
     * @param  array<string, ActivityCategory>  $categories
     */
    private function cohort(Course $course, array $categories, int $count, ?int $completedIndex): void
    {
        for ($i = 0; $i < $count; $i++) {
            // firstName + lastName evita os tratamentos ("Sra.") e sufixos ("Jr.") que name() sorteia no pt_BR.
            $student = User::factory()->student()->create(['name' => fake()->firstName().' '.fake()->lastName()]);
            $this->enroll($student, $course, sprintf('2025%07d', $course->id * 100 + $i));
            $this->cursor = [];

            if ($i === $completedIndex) {
                foreach ($categories as $category) {
                    $cap = $category->max_hours ?? 40;

                    for ($filled = 0, $daysAgo = 400; $filled < $cap; $daysAgo -= 25) {
                        [$title, $hours] = $this->next($category);
                        $hours = min($hours, $cap - $filled);
                        $this->activity($student, $category, $title, $hours, ActivityStatus::Approved, $daysAgo);
                        $filled += $hours;
                    }
                }

                continue;
            }

            $target = fake()->numberBetween(20, (int) ($course->required_hours * 0.8));

            for ($total = 0; $total < $target;) {
                /** @var ActivityCategory $category */
                $category = fake()->randomElement(array_values($categories));
                [$title, $hours] = $this->next($category);
                /** @var ActivityStatus $status */
                $status = fake()->randomElement([ActivityStatus::Approved, ActivityStatus::Approved, ActivityStatus::Approved, ActivityStatus::Pending, ActivityStatus::Rejected]);

                $this->activity(
                    $student, $category, $title, $hours, $status, fake()->numberBetween(3, 400),
                    reason: $status === ActivityStatus::Rejected ? 'Comprovante sem assinatura da instituição emissora.' : null,
                );
                $total += $hours;
            }
        }
    }

    /**
     * O próximo título (e sua carga) da lista da categoria, em rodízio.
     *
     * @return array{0: string, 1: int}
     */
    private function next(ActivityCategory $category): array
    {
        $pool = self::POOLS[$category->name] ?? self::POOLS['Ensino'];
        $position = $this->cursor[$category->name] ?? fake()->numberBetween(0, count($pool) - 1);
        $this->cursor[$category->name] = $position + 1;

        return $pool[$position % count($pool)];
    }

    /**
     * Envios caem dentro do semestre letivo: janeiro, fevereiro, julho e a
     * segunda quinzena de dezembro recuam 45 dias (quantas vezes for preciso),
     * o que espalha as datas em vez de empilhá-las na última semana de aulas.
     */
    private function inSemester(CarbonInterface $date): CarbonInterface
    {
        while (in_array($date->month, [1, 2, 7], true) || ($date->month === 12 && $date->day > 15)) {
            $date = $date->subDays(45);
        }

        return $date;
    }

    private function enroll(User $student, Course $course, string $registration): void
    {
        Enrollment::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            'registration_number' => $registration,
            'status' => EnrollmentStatus::Approved,
            'reviewed_by' => $course->coordinator_id,
            'reviewed_at' => now()->subYear(),
        ]);
    }

    /**
     * @param  list<array{0: string, 1: string|null, 2: int|null}>  $rows
     * @return array<string, ActivityCategory>
     */
    private function categories(Course $course, array $rows): array
    {
        $categories = [];

        foreach ($rows as [$name, $description, $cap]) {
            $categories[$name] = $course->categories()->create(['name' => $name, 'description' => $description, 'max_hours' => $cap]);
        }

        return $categories;
    }

    private function activity(
        User $student,
        ActivityCategory $category,
        string $title,
        int $hours,
        ActivityStatus $status,
        int $daysAgo,
        ?string $reason = null,
        bool $seen = true,
        bool $png = false,
    ): Activity {
        $proof = $png ? $this->proofs->png($student, $title, $hours) : $this->proofs->pdf($student, $title, $hours);
        $submitted = $this->inSemester(now()->subDays($daysAgo));
        $decided = $status === ActivityStatus::Pending ? null : $submitted->addDays(3);

        return Activity::forceCreate([
            ...$proof,
            'user_id' => $student->id,
            'activity_category_id' => $category->id,
            'title' => $title,
            'hours' => $hours,
            'status' => $status,
            'rejection_reason' => $reason,
            'reviewed_by' => $decided ? $category->course->coordinator_id : null,
            'reviewed_at' => $decided,
            'decision_seen_at' => $decided && $seen ? $decided->addDay() : null,
            'created_at' => $submitted,
            'updated_at' => $decided ?? $submitted,
        ]);
    }
}
