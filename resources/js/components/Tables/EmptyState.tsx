import type { ComponentProps } from 'react';
import Icon from '../UI/Icon';
export default function EmptyState({
    columns,
    icon,
    message,
}: {
    columns: number;
    icon: ComponentProps<typeof Icon>['name'];
    message: string;
}) {
    return (
        <tr>
            <td colSpan={columns} className="h-[14.1em] border-b border-border text-center font-semibold">
                <Icon name={icon} className="mx-auto mb-3 size-[2em] text-primary" />
                {message}
            </td>
        </tr>
    );
}
