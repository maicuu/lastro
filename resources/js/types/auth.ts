import type { Role } from './domain';

export type User = {
    id: number;
    name: string;
    email: string;
    role: Role;
};

export type Auth = {
    user: User;
};
