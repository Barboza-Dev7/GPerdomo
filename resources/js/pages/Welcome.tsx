import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import LoginForm, { Arrow } from '../components/Auth/LoginForm';
import Logo from '../components/Logo';

export default function Welcome({ showLogin = false }: { showLogin?: boolean }) {
    const [login, setLogin] = useState(showLogin);
    const opener = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLElement>(null);

    function switchPanel(open: boolean) {
        flushSync(() => setLogin(open));
        const target = open ? panel.current?.querySelector('input') : opener.current;
        target?.focus({ preventScroll: true });
    }

    return (
        <div lang="es" className="relative isolate flex min-h-svh flex-col bg-login px-[6%] text-surface sm:px-[7%]">
            <div className="gp-sky" aria-hidden="true">
                <div className="gp-orbit" />
            </div>

            <header className="flex items-center gap-4 py-7 sm:gap-5 sm:py-10">
                <Logo className="w-16 sm:w-20" />
                <span className="border-l border-surface/35 pl-4 text-lg leading-[1.05] tracking-tight sm:pl-5 sm:text-xl">
                    Grupo
                    <strong className="block font-semibold">Perdomo</strong>
                </span>
            </header>

            <main
                className="grid flex-1 items-center py-5 sm:pb-12"
                onKeyDown={(event) => {
                    if (login && event.key === 'Escape') switchPanel(false);
                }}
            >
                <section
                    inert={login}
                    className={`col-start-1 row-start-1 motion-safe:transition-[opacity,translate] motion-safe:duration-300 ${login ? '-translate-x-5 opacity-0' : 'delay-100'}`}
                >
                    <p className="mb-6 flex items-center gap-4 text-xs font-semibold tracking-[0.22em] text-primary-tint uppercase sm:text-sm">
                        <span className="h-0.5 w-10 bg-primary-highlight" />
                        Portal interno
                    </p>
                    <h1 className="text-[clamp(2rem,10.6vw,6.5rem)] leading-[1.04] tracking-[-0.05em] sm:text-[clamp(3.5rem,6.1vw,6.5rem)]">
                        Bienvenido a
                        <span className="block font-semibold">
                            Grupo Perdomo<span className="text-primary-highlight">.</span>
                        </span>
                    </h1>

                    <button
                        type="button"
                        ref={opener}
                        onClick={() => switchPanel(true)}
                        className="mt-10 inline-flex min-h-14 cursor-pointer items-center gap-7 rounded-xl border border-surface/15 bg-primary px-7 text-base font-semibold shadow-lg shadow-primary-deep/30 transition-colors hover:bg-primary-hover sm:mt-12 sm:min-h-15 sm:text-lg"
                    >
                        Iniciar sesión <Arrow />
                    </button>
                </section>
                <section
                    ref={panel}
                    inert={!login}
                    className={`col-start-1 row-start-1 w-full max-w-[25rem] motion-safe:transition-[opacity,translate] motion-safe:duration-300 ${login ? 'delay-100' : 'translate-x-4 opacity-0'}`}
                >
                    <LoginForm key={login ? 'open' : 'closed'} onBack={() => switchPanel(false)} />
                </section>
            </main>

            <footer className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center border-t border-surface/20 py-6 text-sm text-border sm:py-8">
                <span>© {new Date().getFullYear()} Grupo Perdomo</span>
                <span className="flex items-center gap-2">
                    <svg
                        aria-hidden="true"
                        className="size-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <rect x="5" y="10" width="14" height="11" rx="2" />
                        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
                    </svg>
                    Uso exclusivo para colaboradores
                </span>
            </footer>
        </div>
    );
}
