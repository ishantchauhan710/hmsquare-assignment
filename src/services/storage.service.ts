import { Storage } from "@google-cloud/storage";
import path from "node:path";

const storage = new Storage();

export async function uploadToGcs(
    filePath: string,
    originalName: string
) {
    const bucketName = process.env.GCS_BUCKET_NAME;

    if (!bucketName) {
        throw new Error("GCS_BUCKET_NAME is missing in .env");
    }

    const fileName = `${Date.now()}-${path.basename(originalName)}`;
    const destination = `orders/${fileName}`;

    await storage.bucket(bucketName).upload(filePath, {
        destination,
        metadata: {
            contentType: "text/csv",
        },
    });

    console.log(`File uploaded to GCS: ${destination}`);

    return `gs://${bucketName}/${destination}`;
}