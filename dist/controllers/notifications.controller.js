import { z } from "zod";
import { listNotifications, markNotificationRead } from "../services/notifications.service.js";
export async function getMyNotifications(req, res) {
    const userId = req.auth.userId;
    const notifications = await listNotifications(userId);
    res.json(notifications);
}
export async function postMarkNotificationRead(req, res) {
    const body = z.object({
        notification_id: z.string().uuid()
    }).parse(req.body);
    const userId = req.auth.userId;
    const notification = await markNotificationRead(body.notification_id, userId);
    res.json(notification);
}
