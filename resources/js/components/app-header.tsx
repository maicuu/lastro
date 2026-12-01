import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { UserMenuContent } from '@/components/user-menu-content';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useInitials } from '@/hooks/use-initials';
import {
    isNavItemActive,
    navItemsFor,
    type HeaderNavItem,
} from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { home } from '@/routes';

export function AppHeader() {
    const { auth, badges, enrollment, institution } = usePage().props;
    const getInitials = useInitials();
    const { currentUrl } = useCurrentUrl();
    const items = navItemsFor(auth.user.role, badges);
    const context = enrollment?.course ?? institution;

    const renderItem = (item: HeaderNavItem, stacked: boolean) => {
        const active = isNavItemActive(item, currentUrl);

        return (
            <Link
                key={item.title}
                href={item.href}
                prefetch
                aria-current={active ? 'page' : undefined}
                className={cn(
                    'relative inline-flex items-center gap-2 text-sm font-medium transition-colors',
                    stacked ? 'self-start py-2' : 'h-14',
                    active ? 'text-ink' : 'text-ink-soft hover:text-ink',
                    active &&
                        'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-ink',
                )}
            >
                {item.title}
                {item.count ? (
                    <span className="min-w-5 bg-ink px-1 text-center text-xs text-paper condensed tabular-nums">
                        {item.count}
                        {item.badgeLabel ? (
                            <span className="sr-only">
                                {` ${item.badgeLabel(item.count)}`}
                            </span>
                        ) : null}
                    </span>
                ) : null}
            </Link>
        );
    };

    return (
        <header className="border-b-2 border-ink bg-paper">
            <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-6 px-4">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="lg:hidden"
                            aria-label="Abrir navegação"
                        >
                            <Menu className="size-5" />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-64 bg-paper p-6">
                        <SheetTitle className="sr-only">Navegação</SheetTitle>
                        <nav
                            className="mt-8 flex flex-col"
                            aria-label="Principal"
                        >
                            {items.map((item) => renderItem(item, true))}
                        </nav>
                    </SheetContent>
                </Sheet>

                <Link
                    href={home()}
                    className="shrink-0"
                    aria-label="Lastro, início"
                >
                    <AppLogo />
                </Link>

                <nav
                    className="hidden h-full items-center gap-6 lg:flex"
                    aria-label="Principal"
                >
                    {items.map((item) => renderItem(item, false))}
                </nav>

                <div className="ml-auto flex items-center gap-4">
                    <span className="hidden text-xs tracking-[0.12em] text-ink-soft uppercase condensed md:block">
                        {context}
                    </span>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="size-9 rounded-full p-0"
                                aria-label="Menu da conta"
                            >
                                <Avatar className="size-8">
                                    <AvatarFallback className="bg-ink text-paper">
                                        {getInitials(auth.user.name)}
                                    </AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end">
                            <UserMenuContent user={auth.user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}
