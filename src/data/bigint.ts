export function read(buffer: Buffer): bigint {
    return buffer.readBigInt64LE();
}

export function getFallbackValue(): bigint {
    return 0n;
}
