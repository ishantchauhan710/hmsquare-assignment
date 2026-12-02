import { parseCsv } from "../utils/csv.parser.js";
import { insertOrders } from "./order.service.js";

export async function importOrdersFromCsv(filePath: string) {

    let insertedRows = 0;

    const result = await parseCsv(
        filePath,

        async (batch) => {
            const inserted = await insertOrders(batch);
            insertedRows += inserted;
        },

        500
    );

    return {
        totalRows: result.totalRows,
        validRows: result.validRows,
        invalidRows: result.invalidRows,
        insertedRows,
    };
}