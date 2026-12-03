
import { Router } from "express";
import multer from "multer";
import { unlink } from "node:fs/promises";

import { uploadToGcs } from "../services/storage.service.js";
import { importOrdersFromCsv } from "../services/order.import.service.js";
import { getOrderById, getOrdersByCustomerId } from "../services/order.query.service.js";
import { logger } from "../utils/logger.js";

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

        // Upload original file to GCS
        const gcsPath = await uploadToGcs(
            req.file.path,
            req.file.originalname
        );

        logger.info("File uploaded to GCS", { gcsPath });

        // Parse CSV and insert orders into PostgreSQL
        const result = await importOrdersFromCsv(req.file.path);

        logger.info("Order import completed", { ...result });

        res.status(200).json({
            success: true,
            message: "Orders imported successfully",
            gcsPath,
            ...result,
        });

    } catch (error) {
        logger.error("Order import failed", { error });

        res.status(500).json({
            success: false,
            message: "Failed to import orders",
        });

    } finally {
        await unlink(req.file.path).catch(console.error);
    }
});

export default router;
