interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <>
            <div className="flex min-h-screen items-center justify-center bg-surface px-6 text-error-title">
                <main className="flex items-center gap-4 text-error-detail">
                    <span className="border-r border-error-title/10 pr-4 text-lg font-medium text-error-title">
                        {error.status}
                    </span>
                    <p className="text-sm">{error.message}</p>
                </main>
            </div>
        </>
    );
}
