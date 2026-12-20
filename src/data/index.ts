import type { ColumnDefinition } from "../column.js";
import { Database } from "../Database.js";
import { type ColumnType, ColumnTypes, type Value, type ValueMap } from "../types.js";
import * as bigInt from "./bigint.js";
import * as binary from "./binary.js";
import * as byte from "./byte.js";
import * as complex from "./complex/index.js";
import * as currency from "./currency.js";
import * as dateTime from "./datetime.js";
import * as dateTimeExtended from "./datetimextended.js";
import * as double from "./double.js";
import * as float from "./float.js";
import * as integer from "./integer.js";
import * as long from "./long.js";
import * as memo from "./memo.js";
import * as numeric from "./numeric.js";
import * as ole from "./ole.js";
import * as repId from "./repid.js";
import * as text from "./text.js";

const readerByColType: {
    [type in Exclude<ColumnType, typeof ColumnTypes.Boolean>]:
        | {
              read: (buffer: Buffer, column: ColumnDefinition, database: Database) => ValueMap[type];
              getFallbackValue: () => ValueMap[type];
          }
        | undefined;
} = {
    [ColumnTypes.BigInt]: bigInt,
    [ColumnTypes.Binary]: binary,
    [ColumnTypes.Byte]: byte,
    [ColumnTypes.Complex]: complex,
    [ColumnTypes.Currency]: currency,
    [ColumnTypes.DateTime]: dateTime,
    [ColumnTypes.DateTimeExtended]: dateTimeExtended,
    [ColumnTypes.Double]: double,
    [ColumnTypes.Float]: float,
    [ColumnTypes.Integer]: integer,
    [ColumnTypes.Long]: long,
    [ColumnTypes.Memo]: memo,
    [ColumnTypes.Numeric]: numeric,
    [ColumnTypes.OLE]: ole,
    [ColumnTypes.RepID]: repId,
    [ColumnTypes.Text]: text,
};

export function readFieldValue(
    buffer: Buffer,
    column: ColumnDefinition,
    database: Database,
    options?: {
        ignoreCorruptValues?: boolean | undefined;
    },
): Value | undefined {
    if (column.type === ColumnTypes.Boolean) {
        throw new Error("readFieldValue does not handle type boolean");
    }

    const reader = readerByColType[column.type];
    if (!reader) {
        return `Column type ${column.type} is currently not supported`;
    }

    try {
        return reader.read(buffer, column, database);
    } catch (error) {
        if (options?.ignoreCorruptValues) {
            return reader.getFallbackValue();
        }

        throw error;
    }
}
