import { useState } from 'react';
import Button from '../../../components/UI/Button';
import Icon from '../../../components/UI/Icon';
import PageHeader from '../../../components/UI/PageHeader';
import SummaryCards from '../../../components/UI/SummaryCards';
import AppLayout from '../../../layouts/AppLayout';
import AreaDetails from './AreaDetails';
import AreaDialog from './AreaDialog';
import AreaList from './AreaList';
import type { Area } from './types';

function searchable(text: string) {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export default function Index({ areas }: { areas: Area[] }) {
    const [dialog, setDialog] = useState<{ key: number; area?: Area }>({ key: 0 });
    const [selectedId, setSelectedId] = useState<number>();
    const [query, setQuery] = useState('');
    const openDialog = (area?: Area) => setDialog((previous) => ({ key: previous.key + 1, area }));
    const filter = searchable(query);
    const visible = areas.filter((area) => searchable(area.name).includes(filter));
    const selected = visible.find((area) => area.id === selectedId) ?? visible[0];

    return (
        <div className="@container text-[clamp(0.875rem,min(1.04vw,1.8dvh),1.25rem)] text-navy">
            <PageHeader
                title="Áreas y departamentos"
                subtitle="Administra la estructura funcional del grupo empresarial."
                action={
                    <Button
                        variant="primary"
                        className="flex items-center gap-2 text-[0.9em] font-bold"
                        onClick={() => openDialog()}
                    >
                        <Icon name="plus" className="size-[1.25em]" />
                        Nueva área
                    </Button>
                }
            />
            <SummaryCards
                stats={[
                    { label: 'Áreas registradas', icon: 'layers', value: areas.length },
                    {
                        label: 'Departamentos',
                        icon: 'hierarchy',
                        value: areas.reduce((total, area) => total + area.departments.length, 0),
                    },
                    { label: 'Áreas activas', icon: 'chart', value: areas.filter((area) => area.active).length },
                ]}
            />
            <div className="grid items-start gap-[1em] @4xl:grid-cols-[1fr_2fr]">
                <AreaList
                    areas={visible}
                    selectedId={selected?.id}
                    onSelect={setSelectedId}
                    query={query}
                    onSearch={setQuery}
                />
                {selected ? (
                    <AreaDetails key={selected.id} area={selected} onEdit={() => openDialog(selected)} />
                ) : (
                    <p
                        role="status"
                        className="rounded-[1em] border border-border bg-surface p-8 text-center text-muted"
                    >
                        {areas.length
                            ? 'No hay áreas que coincidan con la búsqueda.'
                            : 'Usa «Nueva área» para crear la primera área.'}
                    </p>
                )}
            </div>
            {dialog.key > 0 && (
                <AreaDialog
                    key={dialog.key}
                    area={dialog.area}
                    onSaved={(id) => {
                        setQuery('');
                        setSelectedId(id);
                    }}
                />
            )}
        </div>
    );
}

Index.layout = [AppLayout];
