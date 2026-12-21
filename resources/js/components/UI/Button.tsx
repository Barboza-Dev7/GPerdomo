import type { ComponentProps } from 'react';
const variants = {
    primary: 'bg-primary text-surface hover:bg-primary-dark disabled:cursor-wait disabled:opacity-60',
    secondary: 'border border-border bg-surface hover:bg-background',
};
export default function Button({
    variant = 'secondary',
    className = '',
    type = 'button',
    ...props
}: ComponentProps<'button'> & { variant?: keyof typeof variants }) {
    return (
        <button
            type={type}
            className={`cursor-pointer rounded-xl px-5 py-3 ${variants[variant]} ${className}`}
            {...props}
        />
    );
}
