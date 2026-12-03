import "dotenv/config";

import { connectDatabases, shards } from "./config/database.js";
import { logger } from "./utils/logger.js";
import { startImportWorker } from "./services/import.worker.service.js";

async function start() {
    try {
        await connectDatabases();
        await startImportWorker();
    } catch (error) {
        logger.error("Worker startup failed", error);

        await Promise.all(
            shards.map((pool) => pool.end())
        );

        process.exit(1);
    }
}

start();