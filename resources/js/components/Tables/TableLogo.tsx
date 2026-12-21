import type { ComponentProps } from 'react';
import Icon from '../UI/Icon';
export default function TableLogo({ src, icon }: { src?: string; icon: ComponentProps<typeof Icon>['name'] }) {
    return src ? (
        <img
            src={src}
            alt=""
            loading="lazy"
            className="aspect-square size-[2.85em] shrink-0 rounded-[14%] object-contain"
        />
    ) : (
        <span className="grid size-[2.5em] shrink-0 place-items-center rounded-[0.75em] bg-primary-tint text-[1.14em] text-primary">
            <Icon name={icon} className="size-[1.3em]" />
        </span>
    );
}
