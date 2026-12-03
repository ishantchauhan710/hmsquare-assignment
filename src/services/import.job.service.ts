import { randomUUID } from "node:crypto";
import { shards } from "../config/database.js";

const queueDb = shards[0];

if (!queueDb) {
    throw new Error("Import job database is not configured");
}

export async function createImportJob(gcsPath: string) {
    const id = randomUUID();

    await queueDb?.query(
        `INSERT INTO import_jobs (id, gcs_path)
         VALUES ($1, $2)`,
        [id, gcsPath]
    );

    return id;
}

export async function claimNextJob() {
    const result = await queueDb?.query(
        `
        WITH next_job AS (
            SELECT id
            FROM import_jobs
            WHERE
                (
                    status = 'pending'
                    AND next_attempt_at <= NOW()
                )
                OR
                (
                    status = 'processing'
                    AND locked_at < NOW() - INTERVAL '30 minutes'
                )
            ORDER BY created_at
            FOR UPDATE SKIP LOCKED
            LIMIT 1
        )
        UPDATE import_jobs AS job
        SET
            status = 'processing',
            attempts = attempts + 1,
            locked_at = NOW(),
            updated_at = NOW()
        FROM next_job
        WHERE job.id = next_job.id
        RETURNING job.id, job.gcs_path, job.attempts, job.max_attempts
        `
    );

    return result?.rows[0] ?? null;
}

export async function completeImportJob(id: string) {
    await queueDb?.query(
        `
        UPDATE import_jobs
        SET
            status = 'completed',
            locked_at = NULL,
            completed_at = NOW(),
            updated_at = NOW(),
            last_error = NULL
        WHERE id = $1
        `,
        [id]
    );
}

export async function failImportJob(
    id: string,
    attempts: number,
    maxAttempts: number,
    error: unknown
) {
    const message =
        error instanceof Error ? error.message : String(error);

    const status = attempts >= maxAttempts ? "failed" : "pending";

    await queueDb?.query(
        `
        UPDATE import_jobs
        SET
            status = $2,
            locked_at = NULL,
            last_error = $3,
            next_attempt_at = CASE
                WHEN $2 = 'pending'
                THEN NOW() + (LEAST(60, POWER(2, attempts)) * INTERVAL '1 second')
                ELSE next_attempt_at
            END,
            updated_at = NOW()
        WHERE id = $1
        `,
        [id, status, message]
    );
}

export async function getImportJob(id: string) {
    const result = await queueDb?.query(
        `
        SELECT
            id,
            gcs_path,
            status,
            attempts,
            max_attempts,
            last_error,
            created_at,
            updated_at,
            completed_at
        FROM import_jobs
        WHERE id = $1
        `,
        [id]
    );

    return result?.rows[0] ?? null;
}