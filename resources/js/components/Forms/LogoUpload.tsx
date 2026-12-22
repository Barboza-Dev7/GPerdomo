import type { ComponentProps } from 'react';
import PhotoUpload from './PhotoUpload';

const logoOptions = {
    kind: 'logo',
    cropRatio: [1, 1],
    maxSize: 1024,
    quality: 0.9,
    maxFileSizeMB: 5,
    maxMegapixels: 40,
    maxOutputMB: 2,
} as const;

export default function LogoUpload(props: Omit<ComponentProps<typeof PhotoUpload>, 'options'>) {
    return <PhotoUpload {...props} options={logoOptions} />;
}
