import type { ComponentProps } from 'react';
import Icon from '../UI/Icon';

interface Props {
    src?: string;
    icon: ComponentProps<typeof Icon>['name'];
    landscape?: boolean;
}

export default function TableLogo({ src, icon, landscape = false }: Props) {
    const aspect = landscape ? 'aspect-video' : 'aspect-square';
    return src ? (
        <img
            src={src}
            alt=""
            loading="lazy"
            className={`${aspect} h-[2.85em] shrink-0 rounded-[14%] ${landscape ? 'object-cover' : 'object-contain'}`}
        />
    ) : (
        <span
            className={`grid ${aspect} h-[2.5em] shrink-0 place-items-center rounded-[0.75em] bg-primary-tint text-[1.14em] text-primary`}
        >
            <Icon name={icon} className="size-[1.3em]" />
        </span>
    );
}
