import type { Pool } from "pg";
import type { Order } from "../types/order.js";
import { getShard } from "./shrad.service.js";
import { logger } from "../utils/logger.js";

export async function insertOrders(orders: Order[]) {

    // Group orders by database
    const groups = new Map<number, { shard: Pool; orders: Order[] }>();

    for (const order of orders) {
        const { shard, shardIndex } = getShard(order.customer_id);

        if (!groups.has(shardIndex)) {
            groups.set(shardIndex, { shard, orders: [] });
        }

        groups.get(shardIndex)!.orders.push(order);
    }

    let insertedRows = 0;

    // Insert each group in one batch
    for (const [shardIndex, group] of groups.entries()) {
        const values: (string | Date)[] = [];

        const rows = group.orders.map((order, index) => {
            const position = index * 5;

            values.push(
                order.order_id,
                order.customer_id,
                order.order_date,
                order.order_amount,
                order.status
            );

            return `($${position + 1}, $${position + 2}, $${position + 3}, $${position + 4}, $${position + 5})`;
        });

        const query = `
            INSERT INTO orders (
                order_id, customer_id, order_date, order_amount, status
            )
            VALUES ${rows.join(",")}
            ON CONFLICT (customer_id, order_id) DO NOTHING
        `;

        const client = await group.shard.connect();

        try {
            await client.query("BEGIN");

            const result = await client.query(query, values);

            await client.query("COMMIT");

            const batchInserted = result.rowCount ?? 0;
            insertedRows += batchInserted;

            logger.info("Database batch inserted successfully", {
                shardIndex,
                batchSize: group.orders.length,
                insertedRows: batchInserted,
                skippedRows: group.orders.length - batchInserted,
            });

        } catch (error) {
            await client.query("ROLLBACK").catch((rollbackError) => {
                logger.error("Transaction rollback failed", {
                    shardIndex,
                    error: rollbackError,
                });
            });

            logger.error("Database batch insert failed", {
                shardIndex,
                batchSize: group.orders.length,
                error,
            });

            throw error;

        } finally {
            client.release();
        }
    }

    logger.info("Order batch processing completed", {
        totalOrders: orders.length,
        insertedRows,
        skippedRows: orders.length - insertedRows,
    });

    return insertedRows;
}