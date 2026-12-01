import { index as coordinatorsIndex } from '@/routes/admin/coordinators';
import { index as coursesIndex } from '@/routes/admin/courses';
import { dashboard as coordinatorDashboard } from '@/routes/coordinator';
import { index as categoriesIndex } from '@/routes/coordinator/categories';
import { dashboard as studentDashboard } from '@/routes/student';
import type { Badges, NavItem, Role } from '@/types';

export type HeaderNavItem = NavItem & {
    count?: number;
    badgeLabel?: (count: number) => string;
};

const plural =
    (one: string, many: string) =>
    (count: number): string =>
        count === 1 ? one : many;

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
            ];
        case 'coordinator':
            return [
                {
                    title: 'Fila de revisão',
                    href: coordinatorDashboard(),
                    count: badges.pendingReviews,
                    badgeLabel: plural(
                        'revisão pendente',
                        'revisões pendentes',
                    ),
                },
                { title: 'Categorias', href: categoriesIndex() },
            ];
        case 'admin':
            return [
                { title: 'Cursos', href: coursesIndex() },
                { title: 'Coordenadores', href: coordinatorsIndex() },
            ];
    }
}
