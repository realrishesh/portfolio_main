import type { PortfolioSnapshot } from "@/lib/portfolio-data";

export interface AdminMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  isRead: boolean;
  ipHash: string;
  userAgent: string;
  createdAt: string;
}

export interface AdminRevision {
  id: string;
  label: string;
  createdByEmail: string;
  createdAt: string;
}

export interface AdminAuditEntry {
  id: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  detailsJson: string;
  ipAddress: string;
  createdAt: string;
}

export interface AdminLoginEntry {
  id: string;
  email: string;
  success: boolean;
  reason: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export interface AdminActiveSession {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface AdminOverviewData {
  user: {
    id: string;
    email: string;
    name: string;
    image: string | null;
  };
  isFreshLogin: boolean;
  allowlistedEmails: string[];
  draft: PortfolioSnapshot;
  unpublishedChanges: boolean;
  stats: {
    unreadMessages: number;
    totalMessages: number;
    enabledSections: number;
    totalSections: number;
    mediaCount: number;
  };
  messages: AdminMessage[];
  revisions: AdminRevision[];
  auditLog: AdminAuditEntry[];
  loginHistory: AdminLoginEntry[];
  activeSessions: AdminActiveSession[];
  currentSessionId: string;
}
