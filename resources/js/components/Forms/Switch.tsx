import type { ReactNode } from 'react';
import { FieldError } from './TextField';
interface Props {
    label: ReactNode;
    disabled?: boolean;
    name: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    error?: string;
}
export default function Switch({ label, name, checked, onChange, error, disabled }: Props) {
    return (
        <>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border p-4 has-disabled:cursor-default has-disabled:bg-background">
                {label}
                <input
                    role="switch"
                    type="checkbox"
                    name={name}
                    disabled={disabled}
                    checked={checked}
                    onChange={(event) => onChange(event.target.checked)}
                    className="peer sr-only"
                />
                <span className="w-11 shrink-0 rounded-full bg-muted p-0.5 transition-colors after:block after:size-5 after:rounded-full after:bg-surface after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-focus peer-focus-visible:ring-offset-2" />
            </label>
            <FieldError error={error} />
        </>
    );
}
