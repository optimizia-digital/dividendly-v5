'use client';
import { PortfolioProvider, usePortfolio } from '@/lib/portfolio-context';
import { ReactNode, useEffect } from 'react';

function ThemeApplier({ children }: { children: ReactNode }) {
    const { theme } = usePortfolio();
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
    }, [theme]);
    return <>{children}</>;
}

export function Providers({ children }: { children: ReactNode }) {
    return (
        <PortfolioProvider>
            <ThemeApplier>{children}</ThemeApplier>
        </PortfolioProvider>
    );
}
