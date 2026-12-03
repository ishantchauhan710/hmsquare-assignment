import test from "node:test";
import assert from "node:assert/strict";

import { validateOrderRow } from "../src/utils/order.validator.js";

test("accepts a valid order", () => {
    const result = validateOrderRow({
        order_id: "ORD001",
        customer_id: "CUST001",
        order_date: "2026-12-03T10:00:00Z",
        order_amount: "250.50",
        status: "completed",
    });

    assert.equal(result.error, null);
    assert.notEqual(result.order, null);
    assert.equal(result.order?.order_id, "ORD001");
    assert.equal(result.order?.order_amount, "250.50");
});

test("rejects missing order_id", () => {
    const result = validateOrderRow({
        customer_id: "CUST001",
        order_date: "2026-12-03",
        order_amount: "100",
        status: "completed",
    });

    assert.equal(result.order, null);
    assert.equal(result.error, "Missing order_id");
});

test("rejects missing customer_id", () => {
    const result = validateOrderRow({
        order_id: "ORD001",
        order_date: "2026-12-03",
        order_amount: "100",
        status: "completed",
    });

    assert.equal(result.error, "Missing customer_id");
});

test("rejects invalid order_date", () => {
    const result = validateOrderRow({
        order_id: "ORD001",
        customer_id: "CUST001",
        order_date: "not-a-date",
        order_amount: "100",
        status: "completed",
    });

    assert.equal(result.error, "Invalid order_date");
});

test("rejects invalid order_amount", () => {
    const invalidAmounts = [
        "-100",
        "10.999",
        "abc",
        "10.20.30",
        "12345678901",
    ];

    for (const amount of invalidAmounts) {
        const result = validateOrderRow({
            order_id: "ORD001",
            customer_id: "CUST001",
            order_date: "2026-12-03",
            order_amount: amount,
            status: "completed",
        });

        assert.equal(result.order, null, `Expected ${amount} to be rejected`);
        assert.equal(result.error, "Invalid order_amount");
    }
});

test("rejects missing status", () => {
    const result = validateOrderRow({
        order_id: "ORD001",
        customer_id: "CUST001",
        order_date: "2026-12-03",
        order_amount: "100",
    });

    assert.equal(result.error, "Missing status");
});