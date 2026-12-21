import type { ComponentProps } from 'react';
import Icon from './Icon';

interface Stat {
    icon: ComponentProps<typeof Icon>['name'];
    label: string;
    value: number;
}

export default function SummaryCards({ stats }: { stats: readonly Stat[] }) {
    return (
        <dl className="my-[1.25em] grid grid-flow-col auto-cols-fr gap-[0.8em]">
            {stats.map(({ icon, label, value }) => (
                <div
                    key={label}
                    className="relative flex min-h-[5.6em] flex-col justify-center rounded-[1em] border border-border/60 bg-surface pr-2 pl-[6.8em] shadow-[0_3px_8px] shadow-navy/8"
                >
                    <dt className="leading-snug">
                        <span className="absolute top-1/2 left-[1.9em] grid size-[3.5em] -translate-y-1/2 place-items-center rounded-[1em] bg-primary-tint text-primary">
                            <Icon name={icon} className="size-[1.7em]" />
                        </span>
                        {label}
                    </dt>
                    <dd className="text-[2em] leading-[1.1] font-extrabold">{value}</dd>
                </div>
            ))}
        </dl>
    );
}
