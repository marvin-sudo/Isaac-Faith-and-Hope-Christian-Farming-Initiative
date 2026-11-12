/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PublicGovernanceDoc {
  id: string;
  title: string;
  description: string;
  category: string;
  version: string;
  reviewDate: string | null;
  referenceNumber: string | null;
  accessPolicy: string;
  updatedAt: string;
  fileName: string;
}

export interface AdminGovernanceDoc extends PublicGovernanceDoc {
  privateStorageRef: string;
  mimeType: string;
  fileSize: number;
  status: 'Draft' | 'Published' | 'Archived' | 'Unpublished';
  internalNotes?: string;
  createdBy: string;
  createdAt: string;
  totalRequests?: number;
  pendingRequests?: number;
}

export interface AdminDocRequest {
  id: string;
  referenceNumber: string;
  documentId: string;
  documentTitle: string;
  documentVersion: string;
  requesterName: string;
  requesterEmail: string;
  organization?: string;
  role: string;
  reason: string;
  agreedToPrivacy: boolean;
  submissionTimestamp: string;
  status: 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'Link Issued' | 'Expired' | 'Revoked';
  reviewerId?: string;
  decisionTimestamp?: string;
  internalDecisionNote?: string;
  notificationDeliveryStatus: 'Delivered' | 'Queued' | 'Failed';
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  ipAddress?: string;
}

export interface EmailLogItem {
  id: string;
  timestamp: string;
  to: string;
  subject: string;
  bodyPreview: string;
  fullBody: string;
  emailType: string;
  status: 'Delivered' | 'Queued' | 'Failed';
  retryCount: number;
  lastAttempt: string;
}

export interface GovernanceSettingsData {
  adminNotificationEmail: string;
  organizationName: string;
  enforce24HourExpiry: boolean;
  allowOneTimeDownloadOption: boolean;
  smtpConfigured: boolean;
  lastUpdated: string;
}

// ---------------- Public Endpoints ---------------- //

export async function fetchPublicGovernanceDocuments(): Promise<PublicGovernanceDoc[]> {
  const res = await fetch('/api/governance/documents');
  if (!res.ok) {
    throw new Error('Failed to load published governance documents.');
  }
  const data = await res.json();
  return data.documents || [];
}

export async function submitDocumentAccessRequest(params: {
  fullName: string;
  email: string;
  organization?: string;
  role: string;
  reason: string;
  agreedToPrivacy: boolean;
  documentId: string;
}): Promise<{ success: boolean; referenceNumber: string; message: string }> {
  const res = await fetch('/api/governance/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to submit document access request.');
  }
  return data;
}

export async function verifyAccessToken(token: string): Promise<{
  valid: boolean;
  documentTitle?: string;
  category?: string;
  fileName?: string;
  version?: string;
  expiresAt?: string;
  maskedEmail?: string;
  message?: string;
}> {
  const res = await fetch(`/api/governance/access/verify-token?token=${encodeURIComponent(token)}`);
  const data = await res.json();
  return data;
}

export async function requestVerificationCode(token: string, email: string): Promise<{ success: boolean; message: string }> {
  const res = await fetch('/api/governance/access/request-verification-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, email }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to send verification code.');
  }
  return data;
}

export async function verifyAccessCode(token: string, email: string, code: string): Promise<{
  success: boolean;
  sessionKey: string;
  message: string;
}> {
  const res = await fetch('/api/governance/access/verify-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, email, code }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Verification code failed.');
  }
  return data;
}

export function getDocumentDownloadUrl(token: string, email: string): string {
  return `/api/governance/access/${encodeURIComponent(token)}/download?email=${encodeURIComponent(email)}`;
}

// ---------------- Admin Endpoints ---------------- //

function adminHeaders(adminKey: string = '1234') {
  return {
    'Content-Type': 'application/json',
    'x-admin-key': adminKey,
  };
}

export async function fetchAdminDocuments(adminKey: string = '1234'): Promise<AdminGovernanceDoc[]> {
  const res = await fetch('/api/governance/admin/documents', {
    headers: adminHeaders(adminKey),
  });
  if (!res.ok) throw new Error('Unauthorized or failed to fetch admin documents.');
  const data = await res.json();
  return data.documents || [];
}

export async function createAdminDocument(
  adminKey: string,
  docData: {
    title: string;
    description: string;
    category: string;
    status: string;
    accessPolicy: string;
    internalNotes?: string;
    reviewDate?: string;
    referenceNumber?: string;
    fileName: string;
    mimeType: string;
    fileBase64: string;
  }
): Promise<AdminGovernanceDoc> {
  const res = await fetch('/api/governance/admin/documents', {
    method: 'POST',
    headers: adminHeaders(adminKey),
    body: JSON.stringify(docData),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create document.');
  return data.document;
}

export async function updateAdminDocument(
  adminKey: string,
  id: string,
  docData: Partial<AdminGovernanceDoc>
): Promise<AdminGovernanceDoc> {
  const res = await fetch(`/api/governance/admin/documents/${id}`, {
    method: 'PUT',
    headers: adminHeaders(adminKey),
    body: JSON.stringify(docData),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update document.');
  return data.document;
}

export async function replaceAdminDocumentFile(
  adminKey: string,
  id: string,
  fileData: {
    fileName: string;
    mimeType: string;
    fileBase64: string;
    versionNotes?: string;
  }
): Promise<AdminGovernanceDoc> {
  const res = await fetch(`/api/governance/admin/documents/${id}/replace-file`, {
    method: 'POST',
    headers: adminHeaders(adminKey),
    body: JSON.stringify(fileData),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to replace file.');
  return data.document;
}

export async function deleteAdminDocument(adminKey: string, id: string): Promise<void> {
  const res = await fetch(`/api/governance/admin/documents/${id}`, {
    method: 'DELETE',
    headers: adminHeaders(adminKey),
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'Failed to delete document.');
  }
}

export async function fetchAdminRequests(
  adminKey: string = '1234',
  filters?: { status?: string; documentId?: string; search?: string }
): Promise<AdminDocRequest[]> {
  const params = new URLSearchParams();
  if (filters?.status) params.set('status', filters.status);
  if (filters?.documentId) params.set('documentId', filters.documentId);
  if (filters?.search) params.set('search', filters.search);

  const res = await fetch(`/api/governance/admin/requests?${params.toString()}`, {
    headers: adminHeaders(adminKey),
  });
  if (!res.ok) throw new Error('Failed to fetch access requests.');
  const data = await res.json();
  return data.requests || [];
}

export async function updateAdminRequestStatus(
  adminKey: string,
  id: string,
  status: string,
  internalDecisionNote?: string
): Promise<AdminDocRequest> {
  const res = await fetch(`/api/governance/admin/requests/${id}`, {
    method: 'PATCH',
    headers: adminHeaders(adminKey),
    body: JSON.stringify({ status, internalDecisionNote }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update request.');
  return data.request;
}

export async function issueAdminAccessLink(
  adminKey: string,
  id: string
): Promise<{
  success: boolean;
  grantId: string;
  expiresAt: string;
  secureDownloadLink: string;
  verificationCode: string;
  message: string;
}> {
  const res = await fetch(`/api/governance/admin/requests/${id}/issue-link`, {
    method: 'POST',
    headers: adminHeaders(adminKey),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to issue link.');
  return data;
}

export async function revokeAdminAccessLink(
  adminKey: string,
  id: string,
  reason?: string
): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`/api/governance/admin/requests/${id}/revoke-link`, {
    method: 'POST',
    headers: adminHeaders(adminKey),
    body: JSON.stringify({ reason }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to revoke link.');
  return data;
}

export async function sendAdminRejectionNotice(
  adminKey: string,
  id: string,
  customNote?: string
): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`/api/governance/admin/requests/${id}/send-rejection`, {
    method: 'POST',
    headers: adminHeaders(adminKey),
    body: JSON.stringify({ customNote }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to send rejection.');
  return data;
}

export async function fetchAdminAuditLogs(adminKey: string = '1234'): Promise<AuditLogItem[]> {
  const res = await fetch('/api/governance/admin/audit-logs', {
    headers: adminHeaders(adminKey),
  });
  if (!res.ok) throw new Error('Failed to fetch audit logs.');
  const data = await res.json();
  return data.logs || [];
}

export async function fetchAdminEmailLogs(adminKey: string = '1234'): Promise<EmailLogItem[]> {
  const res = await fetch('/api/governance/admin/email-logs', {
    headers: adminHeaders(adminKey),
  });
  if (!res.ok) throw new Error('Failed to fetch email logs.');
  const data = await res.json();
  return data.logs || [];
}

export async function retryAdminEmail(adminKey: string, id: string): Promise<void> {
  const res = await fetch(`/api/governance/admin/email-logs/${id}/retry`, {
    method: 'POST',
    headers: adminHeaders(adminKey),
  });
  if (!res.ok) throw new Error('Failed to retry email.');
}

export async function fetchAdminSettings(adminKey: string = '1234'): Promise<GovernanceSettingsData> {
  const res = await fetch('/api/governance/admin/settings', {
    headers: adminHeaders(adminKey),
  });
  if (!res.ok) throw new Error('Failed to fetch settings.');
  const data = await res.json();
  return data.settings;
}

export async function updateAdminSettings(
  adminKey: string,
  settings: Partial<GovernanceSettingsData>
): Promise<GovernanceSettingsData> {
  const res = await fetch('/api/governance/admin/settings', {
    method: 'PUT',
    headers: adminHeaders(adminKey),
    body: JSON.stringify(settings),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update settings.');
  return data.settings;
}
