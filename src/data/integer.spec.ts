import { describe, it, expect } from "vitest";
import { read as readInteger } from "./integer.js";

describe("Integer", () => {
    it("can read integer", () => {
        const value = 1337;

        const buffer = Buffer.alloc(2);
        buffer.writeInt16LE(value);

        const result = readInteger(buffer);
        expect(result).toBe(value);
    });
});
