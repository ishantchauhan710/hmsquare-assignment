import test from "node:test";
import assert from "node:assert/strict";
import { getShard } from "../src/services/shrad.service.js";
import { shards } from "../src/config/database.js";

test("routes the same customer to the same shard", () => {
    const first = getShard("CUST001");
    const second = getShard("CUST001");

    assert.equal(first.shardIndex, second.shardIndex);
    assert.equal(first.shard, second.shard);
});

test("routes customers to a valid shard", () => {
    const customerIds = [
        "CUST001",
        "CUST002",
        "CUST003",
        "CUST004",
        "CUST005",
    ];

    for (const customerId of customerIds) {
        const result = getShard(customerId);

        assert.ok(result.shardIndex >= 0);
        assert.ok(result.shardIndex < shards.length);
        assert.equal(result.shard, shards[result.shardIndex]);
    }
});

test("rejects an empty customer ID", () => {
    assert.throws(
        () => getShard(""),
        /Customer ID is required/
    );
});

test("rejects a whitespace-only customer ID", () => {
    assert.throws(
        () => getShard("   "),
        /Customer ID is required/
    );
});