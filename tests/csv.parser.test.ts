import test from "node:test";
import assert from "node:assert/strict";

import { mkdtemp, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { parseCsv } from "../src/utils/csv.parser.js";

test("parses valid rows, skips invalid rows and processes batches", async () => {
    const directory = await mkdtemp(
        path.join(os.tmpdir(), "orders-test-")
    );

    const filePath = path.join(directory, "orders.csv");

    const csvContent = [
        "order_id,customer_id,order_date,order_amount,status",
        "ORD001,CUST001,2026-12-03,100.50,completed",
        "ORD002,CUST002,2026-12-03,200.00,pending",
        "ORD003,CUST003,invalid-date,300.00,completed",
        "ORD004,CUST004,2026-12-03,400.00,completed",
    ].join("\n");

    try {
        await writeFile(filePath, csvContent);

        const batches: number[] = [];

        const result = await parseCsv(
            filePath,
            async (orders) => {
                batches.push(orders.length);
            },
            2
        );

        assert.equal(result.totalRows, 4);
        assert.equal(result.validRows, 3);
        assert.equal(result.invalidRows, 1);

        assert.deepEqual(batches, [2, 1]);
    } finally {
        await rm(directory, {
            recursive: true,
            force: true,
        });
    }
});