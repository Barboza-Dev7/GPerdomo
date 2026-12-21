import { useRef, useState } from 'react';

import PageHeader from '../../../components/UI/PageHeader';
import SummaryCards from '../../../components/UI/SummaryCards';
import AppLayout from '../../../layouts/AppLayout';

import EditButton from '../../../components/Tables/EditButton';
import StatusBadge from '../../../components/Tables/StatusBadge';
import TableToolbar from '../../../components/Tables/TableToolbar';
import TableFooter from '../../../components/Tables/TableFooter';
import TableContainer from '../../../components/Tables/TableContainer';
import TableLogo from '../../../components/Tables/TableLogo';
import EmptyState from '../../../components/Tables/EmptyState';
import BrandDialog from './BrandDialog';
import type { Brand } from './types';

export default function Index({ brands }: { brands: Brand[] }) {
    const [dialog, setDialog] = useState<{ key: number; brand?: Brand }>({ key: 0 });
    const openDialog = (brand?: Brand) => setDialog((previous) => ({ key: previous.key + 1, brand }));
    const search = useRef<HTMLInputElement>(null);
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('');
    const visible = brands.filter(
        (brand) =>
            (!status || brand.active === (status === 'active')) && brand.name.toLocaleLowerCase('es').includes(query),
    );
    return (
        <div className="text-[clamp(0.875rem,1.04vw,1.25rem)] text-navy">
            <PageHeader title="Marcas" subtitle="Administra las marcas comercializadas por Grupo Perdomo." />
            <SummaryCards
                stats={[
                    { icon: 'tag', label: 'Marcas registradas', value: brands.length },
                    { icon: 'tag', label: 'Marcas activas', value: brands.filter((m) => m.active).length },
                ]}
            />
            <TableContainer
                fixed
                label="Listado de marcas"
                toolbar={
                    <TableToolbar
                        resource="marca"
                        onCreate={() => openDialog()}
                        filters={{ input: search, status, onSearch: setQuery, onStatus: setStatus }}
                    />
                }
                header={
                    <>
                        <th scope="col" className="w-[22%] rounded-l-lg">
                            Marca
                        </th>
                        <th scope="col">Descripción</th>
                        <th scope="col" className="w-[15%]">
                            Estado
                        </th>
                        <th scope="col" className="w-[15%] rounded-r-lg">
                            Acciones
                        </th>
                    </>
                }
                footer={<TableFooter visible={visible.length} total={brands.length} singular="marca" plural="marcas" />}
            >
                {visible.map((brand) => (
                    <tr key={brand.id}>
                        <th scope="row" className="pl-[0.6em]">
                            <div className="flex items-center gap-[0.7em]">
                                <TableLogo src={brand.logo_url} icon="tag" />
                                <span className="wrap-anywhere">{brand.name}</span>
                            </div>
                        </th>
                        <td className="whitespace-pre-line wrap-anywhere">{brand.description || '—'}</td>

                        <td>
                            <StatusBadge active={brand.active} />
                        </td>
                        <td>
                            <EditButton name={brand.name} onClick={() => openDialog(brand)} />
                        </td>
                    </tr>
                ))}
                {!visible.length && (
                    <EmptyState
                        columns={4}
                        icon="tag"
                        message={
                            brands.length
                                ? 'No se encontraron marcas con estos filtros.'
                                : 'Aún no hay marcas registradas.'
                        }
                    />
                )}
            </TableContainer>
            {dialog.key > 0 && (
                <BrandDialog
                    key={dialog.key}
                    brand={dialog.brand}
                    onCreated={() => {
                        setQuery('');
                        setStatus('');
                        if (search.current) search.current.value = '';
                    }}
                />
            )}
        </div>
    );
}
Index.layout = [AppLayout];
