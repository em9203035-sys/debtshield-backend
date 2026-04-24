import { db } from "../config/db.js";
import { sendEmail } from "./email.service.js";

export async function createNotification(input: {
  user_id: string;
  type: string;
  title: string;
  body: string;
}) {
  const { data, error } = await db
    .from("notifications")
    .insert({
      user_id: input.user_id,
      type: input.type,
      title: input.title,
      body: input.body
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function listNotifications(userId: string) {
  const { data, error } = await db
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function markNotificationRead(notificationId: string, userId: string) {
  const { data, error } = await db
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function notifyUser(input: {
  user_id: string;
  type: string;
  title: string;
  body: string;
  send_email?: boolean;
}) {
  const notification = await createNotification({
    user_id: input.user_id,
    type: input.type,
    title: input.title,
    body: input.body
  });

  if (input.send_email) {
    const { data: user, error } = await db
      .from("users")
      .select("*")
      .eq("id", input.user_id)
      .single();

    if (!error && user?.email) {
      await sendEmail({
        to: user.email,
        subject: input.title,
        html: `<p>${input.body}</p>`
      });
    }
  }

  return notification;
}

export async function notifyCompanyAdmins(companyId: string, input: {
  type: string;
  title: string;
  body: string;
  send_email?: boolean;
}) {
  const { data: admins, error } = await db
    .from("users")
    .select("*")
    .eq("company_id", companyId)
    .in("role", ["admin", "client"]);

  if (error) throw new Error(error.message);

  for (const user of admins ?? []) {
    await notifyUser({
      user_id: user.id,
      type: input.type,
      title: input.title,
      body: input.body,
      send_email: input.send_email
    });
  }
}

export async function notifyPartnerByEmail(email: string, input: {
  type: string;
  title: string;
  body: string;
  send_email?: boolean;
}) {
  const { data: user, error } = await db
    .from("users")
    .select("*")
    .eq("email", email)
    .single();

  if (!error && user) {
    await notifyUser({
      user_id: user.id,
      type: input.type,
      title: input.title,
      body: input.body,
      send_email: input.send_email
    });
  }
}
