
import { Pool } from "pg";
import "dotenv/config";

const shard0 = new Pool({
    connectionString: process.env.SHARD_0_DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});

const shard1 = new Pool({
    connectionString: process.env.SHARD_1_DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
});

export const shards = [shard0, shard1];

export async function connectDatabases(): Promise<void> {
    await Promise.all(
        shards.map(async (pool, index) => {
            await pool.query("SELECT 1");
            console.log(`PostgreSQL Shard ${index} connected successfully`);
        })
    );
}