import "dotenv/config";
import { uploadToGcs } from "./src/services/storage.service.js";

async function test() {
    console.log("Starting GCS upload...");

    const result = await uploadToGcs(
        "./test-orders-10000.csv",
        "test-orders-10000.csv"
    );

    console.log("Upload successful!");
    console.log("GCS path:", result);
}

test().catch(console.error);