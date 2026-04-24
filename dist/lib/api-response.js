export function ok(data, meta, requestId) {
    return {
        success: true,
        data,
        meta,
        request_id: requestId
    };
}
export function fail(code, message, details, requestId) {
    return {
        success: false,
        error: {
            code,
            message,
            details
        },
        request_id: requestId
    };
}
