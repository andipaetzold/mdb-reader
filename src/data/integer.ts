export function read(buffer: Buffer): number {
    return buffer.readInt16LE();
}

export function getFallbackValue(): number {
    return 0;
}
