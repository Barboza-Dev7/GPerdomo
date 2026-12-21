import AppLayout from '../layouts/AppLayout';

export default function Profile({ userName, email }: { userName: string; email: string }) {
    return (
        <div className="mx-auto max-w-6xl">
            <h1 className="mb-6 text-3xl font-semibold tracking-tight">Mi perfil</h1>
            <dl className="max-w-2xl divide-y divide-border rounded-2xl border border-border bg-surface px-6 shadow-sm">
                <div className="py-6">
                    <dt className="mb-1 text-sm text-muted">Nombre</dt>
                    <dd className="font-semibold wrap-anywhere">{userName}</dd>
                </div>
                <div className="py-6">
                    <dt className="mb-1 text-sm text-muted">Correo electrónico</dt>
                    <dd className="font-semibold wrap-anywhere">{email}</dd>
                </div>
            </dl>
        </div>
    );
}

Profile.layout = [AppLayout];
