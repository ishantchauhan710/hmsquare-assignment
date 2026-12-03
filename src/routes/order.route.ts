import { Router } from "express";
import multer from "multer";
import { unlink } from "node:fs/promises";

import { uploadToGcs } from "../services/storage.service.js";

import { logger } from "../utils/logger.js";
import { createImportJob, getImportJob } from "../services/import.job.service.js";

const router = Router();

const upload = multer({
    dest: "uploads/",
    limits: {
        fileSize: 50 * 1024 * 1024,
    },
    fileFilter: (_req, file, callback) => {
        if (file.originalname.toLowerCase().endsWith(".csv")) {
            callback(null, true);
        } else {
            callback(new Error("Only CSV files are supported"));
        }
    },
});

// POST /upload-orders => Upload CSV to GCS and queue background processing
router.post("/", upload.single("file"), async (req, res) => {
    if (!req.file) {
        res.status(400).json({
            success: false,
            message: "Please upload a CSV file",
        });
        return;
    }

    try {
        logger.info("Order file upload started", {
            filename: req.file.originalname,
            size: req.file.size,
        });

        // Upload original file to Google Cloud Storage
        const gcsPath = await uploadToGcs(
            req.file.path,
            req.file.originalname
        );

        logger.info("File uploaded to GCS", { gcsPath });

        // Create background import job in PostgreSQL
        const jobId = await createImportJob(gcsPath);

        logger.info("Order import job queued", { jobId });

        res.status(202).json({
            success: true,
            message: "File uploaded. Order processing has been queued.",
            jobId,
            status: "pending",
            gcsPath,
        });

    } catch (error) {
        logger.error("Failed to upload or queue orders", { error });

        res.status(500).json({
            success: false,
            message: "Failed to upload or queue orders",
        });

    } finally {
        await unlink(req.file.path).catch((error) => {
            logger.error("Failed to remove temporary upload", { error });
        });
    }
});

// GET /upload-orders/:jobId => Check background import job status
router.get("/:jobId", async (req, res) => {
    try {
        const jobId = req.params.jobId?.trim();

        if (!jobId) {
            res.status(400).json({
                success: false,
                message: "Job ID is required",
            });
            return;
        }

        const job = await getImportJob(jobId);

        if (!job) {
            res.status(404).json({
                success: false,
                message: "Import job not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            job,
        });

    } catch (error) {
        logger.error("Failed to fetch import job", { error });

        res.status(500).json({
            success: false,
            message: "Failed to fetch import job",
        });
    }
});

export default router;