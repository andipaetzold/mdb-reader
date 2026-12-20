export function read(buffer: Buffer): number {
    return buffer.readUInt8();
}

export function getFallbackValue(): number {
    return 0;
}
