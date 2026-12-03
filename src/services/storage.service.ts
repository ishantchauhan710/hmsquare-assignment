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

export async function downloadFromGcs(
    gcsPath: string,
    destination: string
) {
    if (!gcsPath.startsWith("gs://")) {
        throw new Error("Invalid GCS path");
    }

    const pathWithoutProtocol = gcsPath.slice(5);
    const separatorIndex = pathWithoutProtocol.indexOf("/");

    if (separatorIndex === -1) {
        throw new Error("Invalid GCS object path");
    }

    const bucketName = pathWithoutProtocol.slice(0, separatorIndex);
    const objectName = pathWithoutProtocol.slice(separatorIndex + 1);

    await storage
        .bucket(bucketName)
        .file(objectName)
        .download({ destination });
}