import { Router } from "express";
import { getOrderById, getOrdersByCustomerId } from "../services/order.query.service.js";

const router = Router();

router.get("/:orderId", async (req, res) => {
    try {
        const orderId = req.params.orderId?.trim();

        if (!orderId) {
            res.status(400).json({
                success: false,
                message: "Order ID is required",
            });
            return;
        }

        const orders = await getOrderById(orderId);

        if (orders.length === 0) {
            res.status(404).json({
                success: false,
                message: "Order not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });
    } catch (error) {
        console.error("Failed to fetch order:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch order",
        });
    }
});

router.get("/", async (req, res) => {
    try {
        const customerId = req.query.customerId;

        if (typeof customerId !== "string" || !customerId.trim()) {
            res.status(400).json({
                success: false,
                message: "customerId query parameter is required",
            });
            return;
        }

        const orders = await getOrdersByCustomerId(customerId.trim());

        res.status(200).json({
            success: true,
            count: orders.length,
            orders,
        });
    } catch (error) {
        console.error("Failed to fetch customer orders:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch customer orders",
        });
    }
});

export default router;