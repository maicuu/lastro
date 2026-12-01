import type { Auth } from '@/types/auth';
import type { Badges, SharedEnrollment } from '@/types/domain';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            institution: string;
            demo: boolean;
            auth: Auth;
            enrollment: SharedEnrollment;
            badges: Badges;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
