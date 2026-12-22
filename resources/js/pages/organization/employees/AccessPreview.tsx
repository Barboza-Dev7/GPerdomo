import { panel } from '../DetailSections';
import Button from '../../../components/UI/Button';
import { fieldStyle } from '../../../components/Forms/TextField';
export default function AccessPreview() {
    return (
        <section className={panel}>
            <h2 className="text-lg font-bold">Cuenta de acceso</h2>
            <p className="mt-2 text-sm text-muted">
                Vista previa. La gestión de cuentas y su historial estarán disponibles al integrar Control de acceso.
            </p>
            <div className="my-5 grid gap-4 lg:grid-cols-2">
                {['Crear cuenta de usuario', 'Vincular usuario existente'].map((label, i) => (
                    <fieldset disabled key={label} className="space-y-4 rounded-xl border border-border p-5 text-sm">
                        <legend className="px-2 font-bold">{label}</legend>
                        <label className="block">
                            {i ? 'Correo de la cuenta existente' : 'Correo de inicio de sesión'}
                            <input disabled type="email" autoComplete="off" className={fieldStyle} />
                        </label>
                        {!i &&
                            ['Contraseña inicial', 'Confirmar contraseña'].map((text) => (
                                <label className="block" key={text}>
                                    {text}
                                    <input
                                        disabled
                                        type="password"
                                        autoComplete="new-password"
                                        className={fieldStyle}
                                    />
                                </label>
                            ))}
                        <Button disabled variant="primary">
                            {i ? 'Vincular usuario' : 'Crear cuenta'}
                        </Button>
                    </fieldset>
                ))}
            </div>
            <h3 className="font-bold">Historial de acceso</h3>
            <p className="text-sm text-muted">Consulta pendiente de integración.</p>
        </section>
    );
}
