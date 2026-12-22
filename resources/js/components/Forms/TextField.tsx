import type { ComponentProps } from 'react';
export const fieldStyle =
    'mt-2 block w-full rounded-xl border border-border bg-surface px-4 py-3 font-normal placeholder:text-placeholder focus:border-primary focus:ring-3 focus:ring-primary-tint focus:outline-none';

interface FieldProps {
    label: string;
    error?: string;
}
export function FieldError({ error }: { error?: string }) {
    return error ? (
        <span role="alert" className="mt-1 block text-danger">
            {error}
        </span>
    ) : null;
}
export function FieldLabel({ label, required }: { label: string; required?: boolean }) {
    return (
        <>
            {label}{' '}
            {required ? (
                <span className="text-primary">*</span>
            ) : (
                <span className="font-normal text-muted">(opcional)</span>
            )}
        </>
    );
}
export default function TextField({ label, error, ...input }: FieldProps & ComponentProps<'input'>) {
    return (
        <label className="block">
            <FieldLabel label={label} required={input.required} />
            <input {...input} aria-invalid={!!error} className={fieldStyle} />
            <FieldError error={error} />
        </label>
    );
}
export function TextArea({ label, error, ...input }: FieldProps & ComponentProps<'textarea'>) {
    return (
        <label className="block">
            <FieldLabel label={label} required={input.required} />
            <textarea {...input} aria-invalid={!!error} className={fieldStyle + ' resize-y'} />
            <FieldError error={error} />
        </label>
    );
}
