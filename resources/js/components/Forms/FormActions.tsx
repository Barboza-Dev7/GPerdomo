import Button from '../UI/Button';
interface Props {
    formId: string;
    onCancel: () => void;
    processing: boolean;
    submitLabel: string;
}
export default function FormActions({ formId, onCancel, processing, submitLabel }: Props) {
    return (
        <>
            <Button onClick={onCancel}>Cancelar</Button>
            <Button variant="primary" type="submit" form={formId} disabled={processing}>
                {processing ? 'Guardando…' : submitLabel}
            </Button>
        </>
    );
}
