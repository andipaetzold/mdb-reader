[![npm](https://img.shields.io/npm/v/mdb-reader)](https://www.npmjs.com/package/mdb-reader)
[![tests](https://github.com/andipaetzold/mdb-reader/actions/workflows/push.yml/badge.svg?branch=main)](https://github.com/andipaetzold/mdb-reader/actions/workflows/push.yml?query=branch%3Amain)
[![downloads](https://img.shields.io/npm/dm/mdb-reader)](https://www.npmjs.com/package/mdb-reader)
[![license](https://img.shields.io/github/license/andipaetzold/mdb-reader)](https://github.com/andipaetzold/mdb-reader/blob/main/LICENSE)

# MDB Reader

JavaScript library to read data from Access databases.

## Installation

```sh
npm install mdb-reader
```


## Compatibility

### Node / JavaScript

-   Node.js LTS 22 (22.11.0+), 24 (24.11.0+), and 26 (26.13.0+)
-   Works in the browser with [buffer](https://www.npmjs.com/package/buffer) ([Example](https://github.com/andipaetzold/mdb-reader/tree/main/examples/browser))

### Access Database versions

-   Access 97 (Jet 3)
-   Access 2000, XP and 2003 (Jet 4)
-   Access 2010 (ACE14)
-   Access 2013 (ACE15)
-   Access 2016 (ACE16)
-   Access 2019 (ACE17)

### Encryption

-   Jet
-   Office Agile
-   Office RC4 Crypto API

## Dependencies

To decrypt databases, this library requires a few dependencies:

-   [`browserify-aes`](https://www.npmjs.com/browserify-aes): Used by the browser entry
-   [`create-hash`](https://www.npmjs.com/create-hash): Used by the browser entry
-   [`fast-xml-parser`](https://www.npmjs.com/fast-xml-parser)

## Usage

Import `mdb-reader` to select the entry automatically. Node.js uses the Node entry, and browser bundlers using the default export condition use the browser entry.

```javascript
import { readFileSync } from "node:fs";
import MDBReader from "mdb-reader";

const buffer = readFileSync("database.mdb");
const reader = new MDBReader(buffer);

reader.getTableNames(); // ['Cats', 'Dogs', 'Cars']

const table = reader.getTable("Cats");
table.getColumnNames(); // ['id', 'name', 'color']
table.getData(); // [{id: 5, name: 'Ashley', color: 'black'}, ...]
```

To select an entry explicitly, import `mdb-reader/node` or `mdb-reader/browser`.

```javascript
import NodeMDBReader from "mdb-reader/node";
import BrowserMDBReader from "mdb-reader/browser";
```

For browser use, pass a `Buffer` from the [`buffer`](https://www.npmjs.com/package/buffer) polyfill. See the [browser example](examples/browser) for the bundler setup.

## Examples

- [`browser`](examples/browser) - Running in the browser with parcel
- [`browser-cdn`](examples/browser-cdn) - Running in the browser with jsDelivr ESM imports and no build step
- [`to-json`](examples/to-json) - CLI script that accepts a database file name and outputs the data as JSON
- [`sveltekit`](examples/sveltekit) - Running with SvelteKit

## API

### MDBReader

```typescript
class MDBReader {
    /**
     * @param buffer Buffer of the database.
     */
    constructor(
        buffer: Buffer,
        options?: {
            password?: string;
        }
    );

    /**
     * Date when the database was created
     */
    getCreationDate(): Date | null;

    /**
     * Database password
     */
    getPassword(): string | null;

    /**
     * Default sort order
     */
    getDefaultSortOrder(): Readonly<SortOrder>;

    /**
     * Returns an array of table names.
     *
     * @param normalTables Includes user tables.
     * @param systemTables Includes system tables.
     * @param linkedTables Includes linked tables.
     */
    getTableNames({
        normalTables,
        systemTables,
        linkedTables,
    }?: {
        normalTables: boolean;
        systemTables: boolean;
        linkedTables: boolean;
    }): string[];

    /**
     * Returns a table by its name.
     *
     * @param name Name of the table. Case sensitive.
     */
    getTable(name: string): Table;
}
```

### Table

```typescript
class Table {

    /**
     * Name of the table
     */
    readonly name: string,

    /**
     * Number of rows.
     */
    readonly rowCount: number;

    /**
     * Number of columns.
     */
    readonly columnCount: number;

    /**
     * Returns an ordered array of all column definitions.
     */
    getColumns(): Column[];

    /**
     * Returns a column definition by its name.
     *
     * @param name Name of the column. Case sensitive.
     */
    getColumn(name: string): Column;

    /**
     * Returns an ordered array of all column names.
     */
    getColumnNames(): string[];

    /**
     * Returns data from the table.
     *
     * @param columns Columns to be returned. Defaults to all columns.
     * @param rowOffset Index of the first row to be returned. 0-based. Defaults to 0.
     * @param rowLimit Maximum number of rows to be returned. Defaults to Infinity.
     * @param ignoreCorruptValues If true, corrupt or truncated Memo and OLE values fall back to an empty string or an empty buffer instead of throwing. Defaults to false, so corrupt values raise an error.
     */
    getData<TRow extends {
        [column in TColumn]: Value;
        TColumn extends string = string;
    }>(options?: {
        columns?: ReadonlyArray<TColumn>;
        rowOffset?: number;
        rowLimit?: number;
        ignoreCorruptValues?: boolean;
    }): TRow[];
}
```

### Column

```typescript
interface Column {
    /**
     * Name of the table
     */
    name: string;

    /**
     * Type of the table
     */
    type: ColumnType;
    size: number;

    fixedLength: boolean;
    nullable: boolean;
    autoLong: boolean;
    autoUUID: boolean;

    /**
     * Only exists if type = 'numeric'
     */
    precision?: number;

    /**
     * Only exists if type = 'numeric'
     */
    scale?: number;
}
```

## Data Types

The data types returned by `Table.getData()` depends on the column type. Null values are always returned as `null`.

| Column Type      | JavaScript Type |
| ---------------- | --------------- |
| bigint           | `bigint`        |
| binary           | `Buffer`        |
| boolean          | `boolean`       |
| byte             | `number`        |
| complex          | `Attachment[]`  |
| currency         | `string`        |
| datetime         | `Date`          |
| datetimeextended | `string`        |
| double           | `number`        |
| float            | `number`        |
| integer          | `number`        |
| long             | `number`        |
| memo             | `string`        |
| numeric          | `string`        |
| ole              | `Buffer`        |
| repid            | `string`        |
| text             | `string`        |

### Attachment (complex columns)

Columns of type `complex` (attachment fields) return an array of `Attachment` objects. The type is exported from the library. Each item has:

| Property    | Type     | Description                                |
| ----------- | -------- | ------------------------------------------ |
| `name`      | `string` | Original file name.                        |
| `type`      | `string` | File extension / MIME type.                |
| `data`      | `Buffer` | Decoded file bytes.                        |
| `url`       | `string` | Optional URL if the attachment was linked. |
| `timestamp` | `Date`   | Optional modification timestamp.           |
| `flags`     | `number` | Optional flags.                            |

Only `name`, `type`, and `data` are always present; the rest are set when stored in the database.

## Development

Build the Node and browser entries and their shared implementation together, then run the tests against both source entries and the built package.

```sh
npm ci
npm run build
npm test
npm run lint
```

Run `npx vitest` to watch the fixture and unit tests. Rebuild after source changes to refresh the emitted files used by the ESM import check.

## Resources

### MDB Tool

[GitHub](https://github.com/brianb/mdbtools)

Set of applications to read and write Access files, written in C. Main source of knowledge about the file structure and algorithms to extract data from it.

### Jackcess

[Jackcess](https://jackcess.sourceforge.io)

Java library to read and write Access files. It inspired the interface of this library. The databases used for testing are copied from the [repository](https://github.com/jahlborn/jackcess).

## The unofficial MDB Guide

[Tech Specs for the JET format used by Access 1997-2010](http://jabakobob.net/mdb/)

## License

[MIT](LICENSE)
