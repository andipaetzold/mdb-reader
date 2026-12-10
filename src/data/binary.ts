export function read(buffer: Buffer): Buffer {
    const result = Buffer.alloc(buffer.length);
    buffer.copy(result);
    return result;
}

export function getFallbackValue(): Buffer {
    return Buffer.alloc(0);
}
