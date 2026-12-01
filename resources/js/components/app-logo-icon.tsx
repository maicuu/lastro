import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden {...props}>
            <rect x="2.5" y="12" width="5.5" height="10" />
            <rect x="9.25" y="5" width="5.5" height="17" />
            <rect x="16" y="15" width="5.5" height="7" />
            <path
                d="M1 9h22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
            />
        </svg>
    );
}
