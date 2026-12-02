import fs from "node:fs";
import csv from "csv-parser";

import type { Order } from "../types/order.js";
import { validateOrderRow } from "./order.validator.js";

export async function parseCsv(
    filePath: string,
    onBatch: (orders: Order[]) => Promise<void>,
    batchSize = 500
) {
    const batch: Order[] = [];

    let totalRows = 0;
    let invalidRows = 0;

    const stream = fs.createReadStream(filePath).pipe(csv());

    for await (const row of stream) {
        totalRows++;

        const { order, error } = validateOrderRow(row);

        if (error) {
            invalidRows++;
            console.log(`Row ${totalRows}: ${error}`);
            continue;
        }

        batch.push(order!);

        if (batch.length === batchSize) {
            await onBatch([...batch]);
            batch.length = 0;
        }
    }

    if (batch.length > 0) {
        await onBatch(batch);
    }

    return {
        totalRows,
        validRows: totalRows - invalidRows,
        invalidRows,
    };
}