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
        <div lang="es" className="relative isolate flex min-h-svh flex-col bg-[#071933] px-[6%] text-white sm:px-[7%]">
            <style>{`
                    .gp-sky {
                        position: absolute;
                        inset: 0;
                        z-index: -1;
                        overflow: hidden;
                        background:
                            radial-gradient(ellipse at 85% 42%, #154eac, transparent 49%),
                            linear-gradient(120deg, #07142d, #081f4a 68%, #0a3372);
                    }
                    .gp-orbit {
                        position: absolute;
                        width: 92vw;
                        aspect-ratio: 1.7;
                        left: 46%;
                        top: 46%;
                        transform: translateY(-50%) rotate(-45deg);
                        border-radius: 50%;
                        background:
                            linear-gradient(118deg, #030e32 3%, transparent 18% 30%, #03123599 54%),
                            radial-gradient(ellipse closest-side, #09183a 59%, #072469 82%, #194cd6 93%, #4e9bff 98%, #adfaff 99.9%);
                        box-shadow: -12px -18px 75px #167dff6b;
                    }
                    .gp-orbit::before, .gp-orbit::after {
                        content: "";
                        position: absolute;
                        inset: 8% -8% -12% 11%;
                        border-radius: 50%;
                        background: inherit;
                        transform: rotate(9deg);
                    }
                    .gp-orbit::after {
                        inset: 18% -14% -24% 20%;
                        transform: rotate(20deg);
                    }
                    .gp-sky::after {
                        content: "";
                        position: absolute;
                        inset: 0;
                        background:
                            linear-gradient(0deg, #030c21 0%, transparent 30%, transparent 80%, #03143266),
                            linear-gradient(105deg, #05132b 6%, #061632b3 33%, transparent 67%);
                    }
                    @media (max-width: 900px) {
                        .gp-orbit { width: 170vw; left: 23%; top: 83%; }
                        .gp-sky::after { background: linear-gradient(#041431bb, #05122a88 58%, transparent 76%, #030e25 98%); }
                    }
                `}</style>
            <div className="gp-sky" aria-hidden="true">
                <div className="gp-orbit" />
            </div>

            <header className="flex items-center gap-4 py-7 sm:gap-5 sm:py-10">
                <Logo className="w-16 sm:w-20" />
                <span className="border-l border-white/35 pl-4 text-lg leading-[1.05] tracking-tight sm:pl-5 sm:text-xl">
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
                    <p className="mb-6 flex items-center gap-4 text-xs font-semibold tracking-[0.22em] text-blue-100 uppercase sm:text-sm">
                        <span className="h-0.5 w-10 bg-blue-400" />
                        Portal interno
                    </p>
                    <h1 className="text-[clamp(2rem,10.6vw,6.5rem)] leading-[1.04] tracking-[-0.05em] sm:text-[clamp(3.5rem,6.1vw,6.5rem)]">
                        Bienvenido a
                        <span className="block font-semibold">
                            Grupo Perdomo<span className="text-blue-400">.</span>
                        </span>
                    </h1>

                    <button
                        type="button"
                        ref={opener}
                        onClick={() => switchPanel(true)}
                        className="mt-10 inline-flex min-h-14 cursor-pointer items-center gap-7 rounded-xl border border-white/15 bg-[#2563eb] px-7 text-base font-semibold shadow-lg shadow-blue-950/30 transition-colors hover:bg-blue-500 sm:mt-12 sm:min-h-15 sm:text-lg"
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

            <footer className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center border-t border-white/20 py-6 text-sm text-slate-200 sm:py-8">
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
