import type { ReactNode } from 'react';
interface Props {
    label: string;
    toolbar?: ReactNode;
    header: ReactNode;
    children: ReactNode;
    footer: ReactNode;
    fixed?: boolean;
}
export default function TableContainer({ label, toolbar, header, children, footer, fixed }: Props) {
    return (
        <section
            aria-label={label}
            className="flex min-w-0 flex-col rounded-[1em] border border-border/60 bg-linear-to-br from-surface to-background p-[1.2em] shadow-md shadow-navy/8"
        >
            {toolbar}
            <div className="overflow-x-auto">
                <table className={`w-full text-left text-[0.875em] ${fixed ? 'table-fixed' : ''}`}>
                    <thead className="bg-primary-soft text-[0.94em]">
                        <tr className="h-[3.2em] [&>th]:px-[0.9em]">{header}</tr>
                    </thead>
                    <tbody className="[&>tr]:h-[4.7em] [&>tr]:border-b [&>tr]:border-border [&>tr>td]:px-[0.85em]">
                        {children}
                    </tbody>
                </table>
            </div>
            {footer}
        </section>
    );
}
