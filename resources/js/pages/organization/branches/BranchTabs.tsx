import { Link } from '@inertiajs/react';
import Icon from '../../../components/UI/Icon';

const sections = [
    { title: 'General', icon: 'info', path: '' },
    { title: 'Configuración', icon: 'layers', path: '/configuracion' },
] as const;

const tab = 'flex items-center gap-2 rounded-t-xl border-b-[3px] px-[1.4em] py-[0.85em]';

export default function BranchTabs({ url, configuring }: { url: string; configuring: boolean }) {
    return (
        <nav aria-label="Secciones de la sede" className="flex gap-1 overflow-x-auto border-b border-border">
            {sections.map(({ title, icon, path }) => {
                const content = (
                    <>
                        <Icon name={icon} className="size-[1.2em]" />
                        {title}
                    </>
                );
                return Boolean(path) === configuring ? (
                    <span key={title} aria-current="page" className={`${tab} border-primary bg-primary-tint font-bold text-link`}>
                        {content}
                    </span>
                ) : (
                    <Link key={title} href={url + path} className={`${tab} border-transparent font-semibold hover:bg-primary-soft`}>
                        {content}
                    </Link>
                );
            })}
            <button type="button" disabled className={`${tab} border-transparent font-medium text-muted`}>
                <Icon name="team" className="size-[1.2em]" />
                Personal
            </button>
        </nav>
    );
}
