export function capitalizeFirstLetter(value: string) {
    return value.replace(/\p{L}/u, (letter) => letter.toUpperCase());
}

export function formatDescription(value: string) {
    const text = value.trim().replace(/[.\s]+$/u, '');
    return text ? capitalizeFirstLetter(text) + '.' : '';
}
