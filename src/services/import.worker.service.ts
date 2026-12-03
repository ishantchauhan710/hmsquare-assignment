import fs from "node:fs/promises";
import path from "node:path";

import { logger } from "../utils/logger.js";
import { downloadFromGcs } from "./storage.service.js";
import { importOrdersFromCsv } from "./order.import.service.js";
import { claimNextJob, completeImportJob, failImportJob } from "./import.job.service.js";

const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

export async function startImportWorker() {
    logger.info("Order import worker started");

    while (true) {
        let job;

        try {
            job = await claimNextJob();
        } catch (error) {
            logger.error("Failed to claim import job", error);
            await sleep(5000);
            continue;
        }

        if (!job) {
            await sleep(2000);
            continue;
        }

        const filePath = path.resolve(
            "uploads",
            `job-${job.id}.csv`
        );

        try {
            logger.info("Processing import job", {
                jobId: job.id,
                attempt: job.attempts,
            });

            await fs.mkdir("uploads", { recursive: true });

            // Download original CSV from GCS
            await downloadFromGcs(job.gcs_path, filePath);

            // Parse CSV and insert batches into PostgreSQL
            const result = await importOrdersFromCsv(filePath);

            await completeImportJob(job.id);

            logger.info("Import job completed", {
                jobId: job.id,
                ...result,
            });
        } catch (error) {
            logger.error("Import job failed", {
                jobId: job.id,
                attempt: job.attempts,
                error,
            });

            try {
                await failImportJob(
                    job.id,
                    job.attempts,
                    job.max_attempts,
                    error
                );
            } catch (queueError) {
                logger.error("Failed to update import job status", {
                    jobId: job.id,
                    error: queueError,
                });
            }
        } finally {
            await fs.unlink(filePath).catch(() => {});
        }
    }
}