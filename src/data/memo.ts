import type { Column } from "../column.js";
import { Database } from "../Database.js";
import { uncompressText } from "../unicodeCompression.js";

const TYPE_THIS_PAGE = 0x80;
const TYPE_OTHER_PAGE = 0x40;
const TYPE_OTHER_PAGES = 0x00;

/**
 * @see https://github.com/brianb/mdbtools/blob/d6f5745d949f37db969d5f424e69b54f0da60b9b/src/libmdb/data.c#L690-L776
 */
export function read(buffer: Buffer, _col: Column, database: Database): string {
    const memoLength = buffer.readUIntLE(0, 3);

    const type = buffer.readUInt8(3);
    switch (type) {
        case TYPE_THIS_PAGE: {
            const compressedText = buffer.slice(12, 12 + memoLength);
            return uncompressText(compressedText, database.format);
        }

        case TYPE_OTHER_PAGE: {
            const pageRow = buffer.readUInt32LE(4);
            const rowBuffer = database.findPageRow(pageRow);
            const compressedText = rowBuffer.slice(0, memoLength);
            return uncompressText(compressedText, database.format);
        }

        case TYPE_OTHER_PAGES: {
            let pageRow = buffer.readUInt32LE(4);
            const visited = new Set<number>();
            let memoDataBuffer = Buffer.alloc(0);
            while (memoDataBuffer.length < memoLength) {
                if (visited.has(pageRow)) {
                    throw new Error(`Cyclic Memo long-value chain at page-row ${pageRow}`);
                }
                visited.add(pageRow);
                const rowBuffer = database.findPageRow(pageRow);

                if (rowBuffer.length <= 4) {
                    throw new Error("Invalid Memo long-value row: no payload");
                }

                if (memoDataBuffer.length + rowBuffer.length - 4 > memoLength) {
                    break;
                }

                memoDataBuffer = Buffer.concat([memoDataBuffer, rowBuffer.slice(4)]);

                pageRow = rowBuffer.readUInt32LE(0);
                if (pageRow === 0) {
                    break;
                }
            }

            const compressedText = memoDataBuffer.slice(0, memoLength);
            return uncompressText(compressedText, database.format);
        }
        default:
            throw new Error(`Unknown memo type ${type}`);
    }
}

export function getFallbackValue(): string {
    return "";
}
