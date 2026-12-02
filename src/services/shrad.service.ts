import { createHash } from "node:crypto";
import { shards } from "../config/database.js";

function hashCustomerId(customerId: string): number {
  const hash = createHash("sha256")
    .update(customerId)
    .digest();

  return hash.readUInt32BE(0);
}

export function getShard(customerId: string) {
  if (!customerId?.trim()) {
    throw new Error("Customer ID is required");
  }

  const shardIndex = hashCustomerId(customerId) % shards.length;

  return {
    shard: shards[shardIndex]!,
    shardIndex,
  };
}