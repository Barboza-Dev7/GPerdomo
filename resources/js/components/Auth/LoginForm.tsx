import { Form } from '@inertiajs/react';
import { useState } from 'react';

export function Arrow() {
    return (
        <svg
            aria-hidden="true"
            className="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M3 12h17m-7-7 7 7-7 7" />
        </svg>
    );
}

export default function LoginForm({ onBack }: { onBack: () => void }) {
    const [visible, setVisible] = useState(false);
    const field =
        'w-full rounded-xl border border-surface/25 bg-login-field/90 py-3.5 pr-12 pl-12 text-base text-surface placeholder:text-placeholder outline-none transition focus:border-primary-highlight focus:ring-3 focus:ring-primary-highlight/20';
    const icon = 'pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-primary-border';

    return (
        <Form action="/login" method="post" resetOnError={['password']} onError={() => setVisible(false)}>
            {({ processing, errors }) => (
                <>
                    <button
                        disabled={processing}
                        type="button"
                        onClick={onBack}
                        className="group inline-flex min-h-10 cursor-pointer items-center gap-2 rounded text-sm font-medium text-primary-border hover:text-surface"
                    >
                        <span className="rotate-180 motion-safe:transition-transform group-hover:-translate-x-1">
                            <Arrow />
                        </span>
                        Volver
                    </button>
                    <h1 className="mt-3 mb-7 text-[clamp(2rem,5vw,3.5rem)] leading-tight font-semibold tracking-[-0.05em]">
                        Iniciar sesión<span className="text-primary-highlight">.</span>
                    </h1>
                    <label htmlFor="email" className="text-sm font-medium">
                        Correo electrónico
                    </label>
                    <div className="relative mt-2 mb-5">
                        <svg
                            aria-hidden="true"
                            className={icon}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinejoin="round"
                        >
                            <rect x="2" y="4" width="20" height="16" rx="3" />
                            <path d="m3 6 9 7 9-7" />
                        </svg>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            maxLength={254}
                            required
                            autoComplete="username"
                            className={field}
                            placeholder="nombre@empresa.com"
                        />
                    </div>
                    <label htmlFor="password" className="text-sm font-medium">
                        Contraseña
                    </label>
                    <div className="relative mt-2">
                        <svg
                            aria-hidden="true"
                            className={icon}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                        >
                            <rect x="4" y="10" width="16" height="12" rx="3" />
                            <path d="M8 10V6a4 4 0 0 1 8 0v4M12 15v3" />
                        </svg>
                        <input
                            id="password"
                            name="password"
                            required
                            type={visible ? 'text' : 'password'}
                            autoComplete="current-password"
                            className={field}
                            placeholder="Tu contraseña"
                        />
                        <button
                            type="button"
                            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                            className="absolute inset-y-1 right-1 grid w-11 cursor-pointer place-items-center rounded-lg text-primary-border hover:text-surface"
                            onClick={() => setVisible(!visible)}
                        >
                            <svg
                                aria-hidden="true"
                                className="size-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                            >
                                <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
                                <circle cx="12" cy="12" r="3" />
                                {visible && <path d="M3 3l18 18" />}
                            </svg>
                        </button>
                    </div>
                    {(errors.email || errors.password) && (
                        <p className="mt-3 text-sm text-danger-light" role="alert">
                            {errors.email?.startsWith('Too many login attempts')
                                ? 'Demasiados intentos. Vuelve a intentarlo en un minuto.'
                                : 'Revisa tu correo y contraseña e inténtalo de nuevo.'}
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={processing}
                        className="mt-6 flex min-h-14 w-full cursor-pointer hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70 items-center justify-center gap-4 rounded-xl border border-surface/15 bg-primary font-semibold shadow-lg shadow-primary-deep/30"
                    >
                        {processing ? 'Ingresando…' : 'Ingresar'} <Arrow />
                    </button>
                </>
            )}
        </Form>
    );
}
