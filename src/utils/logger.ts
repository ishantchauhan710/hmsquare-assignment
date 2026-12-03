function timestamp() {
    return new Date().toISOString();
}

export const logger = {
    info(message: string, data?: unknown) {
        console.log(`[INFO] [${timestamp()}] ${message}`, data ?? "");
    },

    warn(message: string, data?: unknown) {
        console.warn(`[WARN] [${timestamp()}] ${message}`, data ?? "");
    },

    error(message: string, error?: unknown) {
        console.error(`[ERROR] [${timestamp()}] ${message}`, error ?? "");
    },
};