import type { Order } from "../types/order.js";

export function validateOrderRow(
    row: Record<string, string>
): { order: Order | null; error: string | null } {

    const orderId = row.order_id?.trim();
    const customerId = row.customer_id?.trim();
    const dateValue = row.order_date?.trim();
    const amount = row.order_amount?.trim();
    const status = row.status?.trim();

    if (!orderId) return { order: null, error: "Missing order_id" };
    if (!customerId) return { order: null, error: "Missing customer_id" };
    if (!dateValue) return { order: null, error: "Missing order_date" };
    if (!amount) return { order: null, error: "Missing order_amount" };
    if (!status) return { order: null, error: "Missing status" };

    const orderDate = new Date(dateValue);

    if (Number.isNaN(orderDate.getTime())) {
        return { order: null, error: "Invalid order_date" };
    }

    const parts = amount.split(".");
    const whole = parts[0] ?? "";
    const decimal = parts[1];

    const validDigits = (value: string) =>
        value.length > 0 &&
        [...value].every(char => char >= "0" && char <= "9");

    if (
        parts.length > 2 ||
        !validDigits(whole) ||
        whole.length > 10 ||
        (decimal !== undefined &&
            (!validDigits(decimal) || decimal.length > 2))
    ) {
        return { order: null, error: "Invalid order_amount" };
    }

    return {
        order: {
            order_id: orderId,
            customer_id: customerId,
            order_date: orderDate,
            order_amount: amount,
            status,
        },
        error: null,
    };
}