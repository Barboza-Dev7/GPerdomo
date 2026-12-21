import { useId, type ReactNode, type RefObject } from 'react';
import Icon from './Icon';

interface SideModalProps {
    ref: RefObject<HTMLDialogElement | null>;
    title: string;
    children: ReactNode;
    footer?: ReactNode;
    onClose?: () => void;
}

export default function SideModal({ ref, title, children, footer, onClose }: SideModalProps) {
    const titleId = useId();
    const close = () => ref.current?.close();

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            onClose={onClose}
            onClick={(event) => {
                if (event.target === event.currentTarget) event.currentTarget.close();
            }}
            className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[clamp(28rem,32vw,38rem)] translate-x-full bg-surface text-base text-navy shadow-2xl transition-[translate,display,overlay] duration-300 transition-discrete backdrop:bg-dialog-overlay/45 backdrop:backdrop-blur-xs open:translate-x-0 motion-reduce:transition-none starting:open:translate-x-full"
        >
            <div className="flex h-full flex-col">
                <header className="gp-header relative flex shrink-0 items-center gap-4 px-7 py-5 text-surface">
                    <h2
                        id={titleId}
                        className="text-2xl font-extrabold tracking-tight uppercase drop-shadow-sm text-shadow-md text-shadow-navy/80"
                    >
                        {title}
                    </h2>
                    <button
                        type="button"
                        aria-label="Cerrar"
                        onClick={close}
                        className="gp-glass ml-auto grid aspect-square cursor-pointer place-items-center rounded-full"
                    >
                        <Icon name="close" className="size-5" />
                    </button>
                </header>
                <div className="flex-1 overflow-y-auto overscroll-contain p-7">{children}</div>
                {footer && (
                    <footer className="flex justify-end gap-3 border-t border-border px-7 py-5 text-sm font-bold">
                        {footer}
                    </footer>
                )}
            </div>
        </dialog>
    );
}
