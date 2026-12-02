import csv from "csv-parser";
import fs from "node:fs";
import { Order } from "../types/order.js";

export function parseCsv(filePath: string): Promise<Order[]> {
  return new Promise((resolve, reject) => {
    const orders: Order[] = [];

    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", (row) => {
        const order: Order = {
          order_id: row.order_id?.trim(),
          customer_id: row.customer_id?.trim(),
          order_date: new Date(row.order_date),
          order_amount: row.order_amount?.trim(),
          status: row.status?.trim(),
        };

        orders.push(order);
      })
      .on("end", () => {
        resolve(orders);
      })
      .on("error", (error) => {
        reject(error);
      });
  });
}