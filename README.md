# Orders Processing System

Backend assignment built using Node.js, TypeScript, PostgreSQL and Google Cloud Storage.

Add this section at the very top of your README, before Setup.

## **Implemented Assignment Features**

- Node.js application using TypeScript and Express.
- CSV file upload (supports approximately 10,000 records).
- Original CSV uploaded to Google Cloud Storage.
- Google Application Default Credentials (ADC) authentication.
- Streaming CSV parsing without loading the entire file into memory.
- Order data validation and invalid-row handling.
- PostgreSQL schema with appropriate data types, primary keys and indexes.
- Application-level sharding using `customer_id`.
- Routing orders to the correct PostgreSQL shard.
- Batch inserts (500 records per batch).
- PostgreSQL transactions.
- Background processing using a separate worker.
- PostgreSQL-backed job queue.
- Retry mechanism with exponential backoff (up to 3 attempts).
- Idempotent inserts to prevent duplicate orders.
- Error handling and application logging.
- `POST /upload-orders` endpoint.
- `GET /orders/:orderId` endpoint.
- `GET /orders?customerId=` endpoint.
- Import job status endpoint.
- Health check endpoint.
- Dockerized PostgreSQL setup.
- 10 Unit tests and 2 PostgreSQL integration tests. 

## Setup

**Install dependencies**

```bash
npm install
```

**Configure `.env`**

```env
PORT=5000
SHARD_0_DATABASE_URL=postgresql://postgres:postgres@localhost:5433/orders_shard_0
SHARD_1_DATABASE_URL=postgresql://postgres:postgres@localhost:5434/orders_shard_1
GCS_BUCKET_NAME=your-bucket-name
```

**Start PostgreSQL**

```bash
docker compose up -d
```

**Initialize databases**

Run `database/order.sql` on both shards:

```powershell
Get-Content -Raw .\database\order.sql | docker exec -i orders-shard-0 psql -U postgres -d orders_shard_0

Get-Content -Raw .\database\order.sql | docker exec -i orders-shard-1 psql -U postgres -d orders_shard_1
```

Run `database/import-jobs.sql` on Shard 0:

```powershell
Get-Content -Raw .\database\import-jobs.sql | docker exec -i orders-shard-0 psql -U postgres -d orders_shard_0
```

**Configure Google ADC**

```bash
gcloud services enable storage.googleapis.com
gcloud auth application-default login
gcloud config set project YOUR_PROJECT_ID
```

## Run

Start API:

```bash
npm run dev
```

Start worker in another terminal:

```bash
npm run worker
```

## API

**Upload CSV**

```bash
curl.exe -X POST http://localhost:5000/upload-orders -F "file=@orders.csv"
```

**Check import status**

```bash
curl.exe http://localhost:5000/upload-orders/JOB_ID
```

**Get order**

```bash
curl.exe http://localhost:5000/orders/ORD000001
```

**Get customer orders**

```bash
curl.exe "http://localhost:5000/orders?customerId=CUST001"
```

**Health check**

```bash
curl.exe http://localhost:5000/status
```

## Sharding

Orders are distributed across two PostgreSQL databases using a SHA-256 hash of `customer_id`.

```text
shardIndex = hash(customer_id) % numberOfShards
```

## Processing

- CSV streaming with batches of 500 records.
- Invalid rows are skipped and logged.
- PostgreSQL transactions for each shard batch.
- Background processing through a PostgreSQL job queue.
- Failed jobs retried up to 3 times with exponential backoff.
- Duplicate orders prevented using `ON CONFLICT DO NOTHING`.

## Tests

```bash
npm run test
npm run test:integration
```

## Build

```bash
npm run typecheck
npm run build
```

## Tech Stack

Node.js · TypeScript · Express · PostgreSQL · Google Cloud Storage · Docker