import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <span className="flex items-center gap-2 text-ink">
            <AppLogoIcon className="size-6 fill-current" />
            <span className="text-lg font-semibold tracking-tight">Lastro</span>
        </span>
    );
}
