import type { Column } from "../column.js";

/**
 * The value is stored as a sign byte followed by a 128-bit unsigned integer. The integer consists of four little-endian
 * 32-bit words, with the most significant word first.
 *
 * @see https://github.com/mdbtools/mdbtools/blob/c3df30837ec2439d18c5515906072dc3306c0795/src/libmdb/money.c#L77-L100
 */
export function read(buffer: Buffer, column: Pick<Column, "scale" | "precision">): string {
    let value = 0n;
    for (let offset = 1; offset < 17; offset += 4) {
        value = (value << 32n) | BigInt(buffer.readUInt32LE(offset));
    }

    const sign = buffer[0]! & 0x80 ? "-" : "";

    // Scale is always set for numeric columns
    const scale = column.scale!;
    if (scale === 0) {
        return `${sign}${value}`;
    }

    const digits = value.toString().padStart(scale + 1, "0");
    return `${sign}${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
}

export function getFallbackValue(): string {
    return "0";
}
