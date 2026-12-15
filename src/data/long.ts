import type { Column } from "../column.js";
import { Database } from "../Database.js";

export function read(buffer: Buffer, _column: Column, _database: Database): number {
    return buffer.readInt32LE(0);
}

export function getFallbackValue(): number {
    return 0;
}
