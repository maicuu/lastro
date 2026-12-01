import { index as coordinatorsIndex } from '@/routes/admin/coordinators';
import { index as coursesIndex } from '@/routes/admin/courses';
import { dashboard as coordinatorDashboard } from '@/routes/coordinator';
import { index as categoriesIndex } from '@/routes/coordinator/categories';
import { index as studentsIndex } from '@/routes/coordinator/students';
import { dashboard as studentDashboard } from '@/routes/student';
import { create as createActivity } from '@/routes/student/activities';
import type { Badges, NavItem, Role } from '@/types';
import { toUrl } from './utils';

export type HeaderNavItem = NavItem & {
    count?: number;
    badgeLabel?: (count: number) => string;
    /**
     * Regra própria de item ativo, para quando o href é prefixo de páginas de
     * outros itens. Sem ela, vale o prefixo do href (`isNavItemActive`).
     */
    activeOn?: (path: string) => boolean;
};

const plural =
    (one: string, many: string) =>
    (count: number): string =>
        count === 1 ? one : many;

const isAtOrUnder = (path: string, base: string): boolean =>
    path === base || path.startsWith(`${base}/`);

const hrefPath = (href: HeaderNavItem['href']): string => {
    const url = toUrl(href);

    return url.startsWith('http') ? new URL(url).pathname : url;
};

export function isNavItemActive(item: HeaderNavItem, path: string): boolean {
    const current = path.length > 1 ? path.replace(/\/+$/, '') : path;

    return item.activeOn
        ? item.activeOn(current)
        : current.startsWith(hrefPath(item.href));
}

export function navItemsFor(role: Role, badges: Badges): HeaderNavItem[] {
    switch (role) {
        case 'student':
            return [
                {
                    title: 'Painel',
                    href: studentDashboard(),
                    count: badges.unseenDecisions,
                    badgeLabel: plural('decisão nova', 'decisões novas'),
                },
                { title: 'Enviar atividade', href: createActivity() },
            ];
        case 'coordinator': {
            const queue = coordinatorDashboard();

            return [
                {
                    title: 'Fila de revisão',
                    href: queue,
                    count: badges.pendingReviews,
                    badgeLabel: plural(
                        'revisão pendente',
                        'revisões pendentes',
                    ),
                    // /coordenacao é prefixo de toda página da coordenação:
                    // o item vale só para a fila e para a revisão (revisao/…).
                    activeOn: (path) =>
                        path === queue.url ||
                        isAtOrUnder(path, `${queue.url}/revisao`),
                },
                { title: 'Alunos', href: studentsIndex() },
                { title: 'Categorias', href: categoriesIndex() },
            ];
        }
        case 'admin':
            return [
                { title: 'Cursos', href: coursesIndex() },
                { title: 'Coordenadores', href: coordinatorsIndex() },
            ];
    }
}
