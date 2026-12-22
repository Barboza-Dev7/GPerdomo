import { Component, type ReactNode } from 'react';
import Button from './Button';
import Icon from './Icon';

interface Props {
    children: ReactNode;
    resetKey: unknown;
    title: string;
    onRetry: () => void;
    pending: boolean;
}
interface State {
    failed: boolean;
    resetKey: unknown;
}

export default class ErrorBoundary extends Component<Props, State> {
    state: State = { failed: false, resetKey: this.props.resetKey };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    static getDerivedStateFromProps({ resetKey }: Props, state: State) {
        return resetKey === state.resetKey ? null : { resetKey, failed: false };
    }
    render() {
        const { children, title, onRetry, pending } = this.props;
        if (!this.state.failed) return children;
        return (
            <div
                role="alert"
                className="grid justify-items-center gap-4 rounded-2xl bg-surface p-10 text-center text-navy shadow-sm"
            >
                <Icon name="info" className="size-9 text-primary" />
                <h2 className="text-xl font-bold">No se pudo mostrar {title}</h2>
                <p className="text-muted">Puedes volver a cargar esta pestaña o continuar en otra.</p>
                <Button variant="primary" disabled={pending} onClick={onRetry}>
                    Reintentar
                </Button>
            </div>
        );
    }
}
