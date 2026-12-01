import { describe, expect, it } from 'vitest';
import { isNavItemActive, navItemsFor } from './navigation';

const badges = { unseenDecisions: 0, pendingReviews: 0 };

const activeTitles = (role: Parameters<typeof navItemsFor>[0], path: string) =>
    navItemsFor(role, badges)
        .filter((item) => isNavItemActive(item, path))
        .map((item) => item.title);

describe('item ativo no menu da coordenação', () => {
    it('marca a fila na raiz e nas páginas de revisão', () => {
        expect(activeTitles('coordinator', '/coordenacao')).toEqual([
            'Fila de revisão',
        ]);
        expect(activeTitles('coordinator', '/coordenacao/revisao/5')).toEqual([
            'Fila de revisão',
        ]);
    });

    it('marca só Categorias nas páginas de categorias', () => {
        expect(activeTitles('coordinator', '/coordenacao/categorias')).toEqual([
            'Categorias',
        ]);
        expect(
            activeTitles('coordinator', '/coordenacao/categorias/criar'),
        ).toEqual(['Categorias']);
        expect(
            activeTitles('coordinator', '/coordenacao/categorias/3/editar'),
        ).toEqual(['Categorias']);
    });

    it('marca só Alunos na lista e na ficha do aluno', () => {
        expect(activeTitles('coordinator', '/coordenacao/alunos')).toEqual([
            'Alunos',
        ]);
        expect(activeTitles('coordinator', '/coordenacao/alunos/5')).toEqual([
            'Alunos',
        ]);
    });

    it('não marca a fila em prefixos parecidos', () => {
        expect(activeTitles('coordinator', '/coordenacao/revisaox')).toEqual(
            [],
        );
    });

    it('ignora a barra final', () => {
        expect(activeTitles('coordinator', '/coordenacao/')).toEqual([
            'Fila de revisão',
        ]);
    });
});

describe('item ativo nos menus de aluno e administração', () => {
    it('mantém o prefixo do href', () => {
        expect(activeTitles('student', '/painel')).toEqual(['Painel']);
        expect(activeTitles('admin', '/admin/cursos')).toEqual(['Cursos']);
        expect(activeTitles('admin', '/admin/cursos/3/editar')).toEqual([
            'Cursos',
        ]);
        expect(activeTitles('admin', '/admin/coordenadores')).toEqual([
            'Coordenadores',
        ]);
    });
});
