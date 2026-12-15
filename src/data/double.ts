export function read(buffer: Buffer): number {
    return buffer.readDoubleLE();
}

export function getFallbackValue(): number {
    return 0;
}
