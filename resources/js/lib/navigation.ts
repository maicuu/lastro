import { index as coursesIndex } from '@/routes/admin/courses';
import { dashboard as coordinatorDashboard } from '@/routes/coordinator';
import { dashboard as studentDashboard } from '@/routes/student';
import type { Badges, NavItem, Role } from '@/types';

export type HeaderNavItem = NavItem & { count?: number };

export function navItemsFor(role: Role, badges: Badges): HeaderNavItem[] {
    switch (role) {
        case 'student':
            return [
                {
                    title: 'Painel',
                    href: studentDashboard(),
                    count: badges.unseenDecisions,
                },
            ];
        case 'coordinator':
            return [
                {
                    title: 'Fila de revisão',
                    href: coordinatorDashboard(),
                    count: badges.pendingReviews,
                },
            ];
        case 'admin':
            return [{ title: 'Cursos', href: coursesIndex() }];
    }
}
