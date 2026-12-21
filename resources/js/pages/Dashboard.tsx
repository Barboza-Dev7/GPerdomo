import { Link } from '@inertiajs/react';
import Icon from '../components/Panel/Icon';
import { tabs } from '../components/Panel/tabs';
import AppLayout from '../layouts/AppLayout';

export default function Dashboard({ userName }: { userName: string }) {
    return (
        <div className="rounded-2xl border border-border bg-surface shadow-sm">
            <div className="p-6 sm:p-8">
                <p className="mb-3 flex items-center gap-3 text-xs font-bold tracking-[0.18em] text-link uppercase">
                    <span className="h-0.5 w-8 bg-primary-hover" />
                    Grupo Perdomo
                </p>
                <h1 className="text-2xl leading-tight tracking-tight wrap-anywhere text-heading">
                    Bienvenido,{' '}
                    <strong className="font-semibold">
                        {userName}
                        <span className="text-primary-active">.</span>
                    </strong>
                </h1>
                <Link
                    href={tabs.Profile.url}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-link hover:underline"
                >
                    Ver mi perfil <Icon name="arrow" className="size-4" />
                </Link>
            </div>
        </div>
    );
}

Dashboard.layout = [AppLayout];
