import test from "node:test";
import assert from "node:assert/strict";

import { shards } from "../../src/config/database.js";

import {
    createImportJob,
    getImportJob,
} from "../../src/services/import.job.service.js";

test("creates and retrieves a background import job", async () => {
    const gcsPath =
        "gs://integration-test-bucket/test-orders.csv";

    let jobId: string | undefined;

    try {
        jobId = await createImportJob(gcsPath);

        assert.ok(jobId);

        const job = await getImportJob(jobId);

        assert.ok(job);

        assert.equal(job.id, jobId);
        assert.equal(job.gcs_path, gcsPath);
        assert.equal(job.status, "pending");
        assert.equal(job.attempts, 0);
        assert.equal(job.max_attempts, 3);

    } finally {
        if (jobId) {
            await shards[0]!.query(
                "DELETE FROM import_jobs WHERE id = $1",
                [jobId]
            );
        }
    }
});