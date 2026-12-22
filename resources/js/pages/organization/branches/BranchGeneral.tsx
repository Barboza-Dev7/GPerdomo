import { useState } from 'react';
import StatusBadge from '../../../components/Tables/StatusBadge';
import Icon from '../../../components/UI/Icon';
import type { BranchDetails } from './types';

const card = 'min-w-0 rounded-[1em] border border-border/60 bg-surface shadow-[0_3px_8px] shadow-navy/8';
const registration = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'America/Bogota' });

export default function BranchGeneral({ branch, company, createdAt }: BranchDetails) {
    const [failedPhoto, setFailedPhoto] = useState<string>();
    const [failedLogo, setFailedLogo] = useState<string>();
    const fields = [
        ['Empresa', company.legal_name, 'building'],
        ['Nombre comercial', company.trade_name, 'tag'],
        ['NIT', company.nit, 'hash'],
        ['Departamento', branch.department, 'map'],
        ['Ciudad', branch.city, 'pin'],
        ['Dirección', branch.address, 'home'],
        ['Teléfono', branch.phone, 'phone'],
        ['Fecha de registro', createdAt && registration.format(new Date(createdAt)), 'calendar'],
    ] as const;

    return (
        <div className="grid items-start gap-[1.2em] @4xl:grid-cols-[2fr_3fr]">
            <section className={`${card} overflow-hidden`} aria-label="Presentación de la sede">
                <div className="grid aspect-video place-items-center bg-linear-to-br from-primary-soft to-primary-tint text-primary">
                    {branch.photo_url && failedPhoto !== branch.photo_url ? (
                        <img
                            className="aspect-video w-full object-cover"
                            src={branch.photo_url}
                            alt={`Sede ${branch.name}`}
                            onError={() => setFailedPhoto(branch.photo_url)}
                        />
                    ) : (
                        <div className="grid justify-items-center gap-3">
                            <Icon name="building" className="size-[3em]" />
                            <span className="text-sm font-medium text-link">
                                {branch.photo_url ? 'Foto no disponible' : 'Sin foto registrada'}
                            </span>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-[1em] p-[1.4em]">
                    {company.logo_url && failedLogo !== company.logo_url && (
                        <img
                            className="size-[4em] shrink-0 rounded-xl border border-border object-contain p-1"
                            src={company.logo_url}
                            alt={`Logo de ${company.legal_name}`}
                            onError={() => setFailedLogo(company.logo_url)}
                        />
                    )}
                    <div className="min-w-0">
                        <h2 className="mb-2 text-[1.25em] leading-tight font-extrabold wrap-anywhere">{branch.name}</h2>
                        <StatusBadge active={branch.active} />
                    </div>
                </div>
            </section>
            <section className={`${card} px-[1.6em] py-[1.4em]`}>
                <h2 className="mb-[0.8em] text-[1.35em] font-extrabold tracking-tight">Información general</h2>
                <dl className="grid gap-x-[1.5em] @2xl:grid-cols-2">
                    {fields.map(([label, value, icon]) => (
                        <div key={label} className="relative min-w-0 border-t border-border py-[1em] pl-[3em]">
                            <dt className="text-[0.88em] font-medium text-muted">
                                <span className="absolute top-[1.2em] left-0 grid size-[2.5em] place-items-center rounded-xl bg-primary-soft text-primary">
                                    <Icon name={icon} className="size-[1.35em]" />
                                </span>
                                {label}
                            </dt>
                            <dd className="mt-1 font-semibold wrap-anywhere">{value || 'Sin registrar'}</dd>
                        </div>
                    ))}
                </dl>
            </section>
        </div>
    );
}
