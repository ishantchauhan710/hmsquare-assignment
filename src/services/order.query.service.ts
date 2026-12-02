
import { shards } from "../config/database.js";
import { getShard } from "./shrad.service.js";

export async function getOrderById(orderId: string) {
    const results = await Promise.all(
        shards.map((shard) =>
            shard.query(
                `SELECT order_id, customer_id, order_date, order_amount, status
                 FROM orders
                 WHERE order_id = $1`,
                [orderId]
            )
        )
    );

    return results.flatMap((result) => result.rows);
}

export async function getOrdersByCustomerId(customerId: string) {
    const { shard } = getShard(customerId);

    const result = await shard.query(
        `SELECT order_id, customer_id, order_date, order_amount, status
         FROM orders
         WHERE customer_id = $1
         ORDER BY order_date DESC`,
        [customerId]
    );

    return result.rows;
}
