import { Link } from '@inertiajs/react';
import Icon from '../components/Panel/Icon';
import { tabs } from '../components/Panel/tabs';
import AppLayout from '../layouts/AppLayout';

export default function Dashboard({ userName }: { userName: string }) {
    return (
        <div className="mx-auto max-w-6xl">
            <div className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#0f2035] via-[#123769] to-blue-600 px-7 py-12 text-white sm:p-14">
                <div
                    aria-hidden="true"
                    className="absolute -top-20 -right-36 -z-10 h-112 w-150 -rotate-45 rounded-[50%] border border-sky-200/40 shadow-[0_0_50px_#3991ff,inset_0_0_50px_#3991ff]"
                />
                <p className="mb-5 flex items-center gap-3 text-xs font-semibold tracking-[0.18em] text-blue-100 uppercase">
                    <span className="h-0.5 w-8 bg-blue-400" />
                    Portal interno
                </p>
                <h1 className="text-4xl font-semibold tracking-tight wrap-anywhere sm:text-5xl">
                    Bienvenido, {userName}
                    <span className="text-blue-300">.</span>
                </h1>
                <Link
                    href={tabs.Profile.url}
                    className="mt-9 inline-flex items-center gap-4 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-900 hover:bg-blue-50"
                >
                    Ver mi perfil <Icon name="arrow" className="size-4" />
                </Link>
            </div>
        </div>
    );
}

Dashboard.layout = [AppLayout];
