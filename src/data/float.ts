export function read(buffer: Buffer): number {
    return buffer.readFloatLE();
}

export function getFallbackValue(): number {
    return 0;
}
