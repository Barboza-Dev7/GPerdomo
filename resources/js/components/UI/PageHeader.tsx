import type { ReactNode } from 'react';

interface Props {
    action?: ReactNode;
    title: string;
    subtitle: string;
}

export default function PageHeader({ title, subtitle, action }: Props) {
    return (
        <header className="rounded-[1em] border border-border/60 bg-surface px-[1.55em] py-[0.85em] shadow-[0_3px_8px] shadow-navy/8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-[2.25em] leading-[1.1] font-extrabold tracking-[-0.045em]">{title}</h1>
                    <p className="mt-[0.25em] text-[1.06em] leading-tight">{subtitle}</p>
                </div>
                {action}
            </div>
        </header>
    );
}
