import { Link } from '@inertiajs/react';
import Icon from '../../../components/UI/Icon';

const sections = [
    { title: 'General', icon: 'info', path: '' },
    { title: 'Configuración', icon: 'layers', path: '/configuracion' },
    { title: 'Personal', icon: 'team', path: '?personal=true' },
] as const;

const tab = 'flex items-center gap-2 rounded-t-xl border-b-[3px] px-[1.4em] py-[0.85em]';

export default function BranchTabs({
    url,
    configuring,
    personal,
}: {
    personal?: boolean;
    url: string;
    configuring: boolean;
}) {
    return (
        <nav aria-label="Secciones de la sede" className="flex gap-1 overflow-x-auto border-b border-border">
            {sections.map(({ title, icon, path }) => {
                const content = (
                    <>
                        <Icon name={icon} className="size-[1.2em]" />
                        {title}
                    </>
                );
                return path === (personal ? '?personal=true' : configuring ? '/configuracion' : '') ? (
                    <span
                        key={title}
                        aria-current="page"
                        className={`${tab} border-primary bg-primary-tint font-bold text-link`}
                    >
                        {content}
                    </span>
                ) : (
                    <Link
                        key={title}
                        href={url + path}
                        className={`${tab} border-transparent font-semibold hover:bg-primary-soft`}
                    >
                        {content}
                    </Link>
                );
            })}
        </nav>
    );
}
