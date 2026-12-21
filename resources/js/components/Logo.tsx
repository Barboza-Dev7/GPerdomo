export default function Logo({ className }: { className: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 234 123" className={className} fill="currentColor">
            <path d="M132 7H72C32 7 6 41 6 78c0 29 17 45 44 45h59l14-63H71l-5 23h23l-4 15H61c-16 0-24-10-21-30 3-19 15-33 32-33h54Z" />
            <path
                fill="var(--color-primary-light)"
                d="M140 7h55c29 0 43 18 38 46-4 21-20 35-45 35h-33l-8 35h-30l14-63h54c9 0 14-4 15-12 2-8-2-13-11-13h-56Z"
            />
        </svg>
    );
}
