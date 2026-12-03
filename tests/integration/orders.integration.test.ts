import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { insertOrders } from "../../src/services/order.service.js";
import { getOrdersByCustomerId } from "../../src/services/order.query.service.js";
import { getShard } from "../../src/services/shrad.service.js";

test("inserts, retrieves and prevents duplicate orders in PostgreSQL", async () => {
    const uniqueId = randomUUID();

    const order = {
        order_id: `TEST-${uniqueId}`,
        customer_id: `TEST-CUSTOMER-${uniqueId}`,
        order_date: new Date(),
        order_amount: "150.50",
        status: "completed",
    };

    const { shard } = getShard(order.customer_id);

    try {
        const inserted = await insertOrders([order]);

        assert.equal(inserted, 1);

        const orders = await getOrdersByCustomerId(
            order.customer_id
        );

        assert.equal(orders.length, 1);
        assert.equal(orders[0].order_id, order.order_id);
        assert.equal(orders[0].customer_id, order.customer_id);

        const duplicateInsert = await insertOrders([order]);

        assert.equal(duplicateInsert, 0);

        const ordersAfterRetry = await getOrdersByCustomerId(
            order.customer_id
        );

        assert.equal(ordersAfterRetry.length, 1);

    } finally {
        await shard.query(
            `DELETE FROM orders
             WHERE customer_id = $1 AND order_id = $2`,
            [order.customer_id, order.order_id]
        );
    }
});