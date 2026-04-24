function write(level, message, meta) {
    const payload = {
        level,
        message,
        ...(meta ? { meta } : {}),
        timestamp: new Date().toISOString()
    };
    const line = JSON.stringify(payload);
    if (level === "error") {
        console.error(line);
        return;
    }
    if (level === "warn") {
        console.warn(line);
        return;
    }
    console.log(line);
}
export const logger = {
    info(message, meta) {
        write("info", message, meta);
    },
    warn(message, meta) {
        write("warn", message, meta);
    },
    error(message, meta) {
        write("error", message, meta);
    }
};
