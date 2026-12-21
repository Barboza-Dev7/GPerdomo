import '../css/app.css';
import '../css/panel.css';
import { createInertiaApp } from '@inertiajs/react';

void createInertiaApp({
    serverHead: true,
    progress: {
        color: 'var(--color-progress)',
    },
});
