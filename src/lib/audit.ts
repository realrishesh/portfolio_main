import crypto from "node:crypto";
import { getDb, schema } from "@/db";

export async function recordAuditLog(params: {
  actorEmail: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}): Promise<void> {
  const db = getDb();
  await db.insert(schema.auditLog).values({
    id: crypto.randomUUID(),
    actorEmail: params.actorEmail,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId ?? "",
    detailsJson: JSON.stringify(params.details ?? {}),
    ipAddress: params.ipAddress ?? "",
    createdAt: new Date(),
  });
}

export async function recordLoginAttempt(params: {
  email: string;
  success: boolean;
  reason?: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<void> {
  const db = getDb();
  await db.insert(schema.loginHistory).values({
    id: crypto.randomUUID(),
    email: params.email,
    success: params.success,
    reason: params.reason ?? "",
    ipAddress: params.ipAddress ?? "",
    userAgent: (params.userAgent ?? "").slice(0, 300),
    createdAt: new Date(),
  });
}
