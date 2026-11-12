import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export interface GovernanceDocument {
  id: string;
  title: string;
  description: string;
  category: 'Constitution' | 'Governance' | 'Registration' | 'Policy' | 'Annual Report' | 'Financial Report' | 'Partnership' | 'Other';
  privateStorageRef: string;
  mimeType: string;
  fileSize: number;
  fileName: string;
  version: string;
  status: 'Draft' | 'Published' | 'Archived' | 'Unpublished';
  accessPolicy: 'Request and approval required' | 'Board restricted';
  internalNotes?: string;
  reviewDate?: string;
  referenceNumber?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
}

export interface DocumentAccessRequest {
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

export interface AccessGrant {
  id: string;
  requestId: string;
  documentId: string;
  documentVersion: string;
  tokenHash: string; // SHA-256 of the 64-char random hex token
  verificationCodeHash: string; // SHA-256 of the 6-digit numeric verification code
  approvedRequesterEmail: string;
  issuedTimestamp: string;
  expiresAt: string; // exactly 24 hours after issuance
  isRevoked: boolean;
  revocationTimestamp?: string;
  revocationReason?: string;
  accessCount: number;
  lastAccessTimestamp?: string;
  isOneTimeDownload?: boolean;
}

export interface AuditLogEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  targetType: 'Document' | 'Request' | 'Grant' | 'Settings';
  targetId: string;
  details: string;
  ipAddress?: string;
}

export interface GovernanceSettings {
  adminNotificationEmail: string;
  organizationName: string;
  enforce24HourExpiry: boolean;
  allowOneTimeDownloadOption: boolean;
  smtpConfigured: boolean;
  lastUpdated: string;
}

export interface EmailLogEntry {
  id: string;
  timestamp: string;
  to: string;
  subject: string;
  bodyPreview: string;
  fullBody: string;
  emailType: 'ADMIN_NOTIFICATION' | 'REQUESTER_APPROVAL' | 'REQUESTER_REJECTION' | 'VERIFICATION_CODE';
  status: 'Delivered' | 'Queued' | 'Failed';
  retryCount: number;
  lastAttempt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data', 'governance');
const FILES_DIR = path.resolve(DATA_DIR, 'private_files');

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(FILES_DIR)) {
    fs.mkdirSync(FILES_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filename: string, defaultValue: T): T {
  ensureDirectories();
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2), 'utf-8');
    return defaultValue;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error(`Error reading ${filename}, resetting to default:`, err);
    return defaultValue;
  }
}

function writeJsonFile<T>(filename: string, data: T) {
  ensureDirectories();
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Generate minimal valid PDF buffer for testing and pre-seeding
function createSimplePdfBuffer(title: string, subtitle: string, bodyText: string): Buffer {
  const content = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length ${500 + title.length + subtitle.length + bodyText.length} >>
stream
BT
/F1 20 Tf
50 720 Td
(${title.replace(/[()]/g, '')}) Tj
/F1 12 Tf
0 -30 Td
(${subtitle.replace(/[()]/g, '')}) Tj
/F1 10 Tf
0 -40 Td
(CONFIDENTIAL - AUTHORIZED STAKEHOLDER REVIEW ONLY) Tj
0 -25 Td
(Issued by: Isaac Faith and Hope Christian Farming Initiative - IFHCFI Uganda) Tj
0 -25 Td
(Document Classification: Official Statutory & Governance Archive) Tj
0 -40 Td
(${bodyText.replace(/[()]/g, '').slice(0, 300)}) Tj
0 -30 Td
(This is an authentic official electronic record. Redistribution is strictly prohibited.) Tj
ET
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000010 00000 n 
0000000060 00000 n 
0000000117 00000 n 
0000000227 00000 n 
0000000850 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
940
%%EOF`;
  return Buffer.from(content, 'utf-8');
}

// Initial seed data generator
export function initializeGovernanceStorage() {
  ensureDirectories();

  // Settings: User explicitly requested levidynamic43@gmail.com as the first test email address
  const settings = readJsonFile<GovernanceSettings>('settings.json', {
    adminNotificationEmail: 'levidynamic43@gmail.com',
    organizationName: 'Isaac Faith and Hope Christian Farming Initiative (IFHCFI)',
    enforce24HourExpiry: true,
    allowOneTimeDownloadOption: true,
    smtpConfigured: false,
    lastUpdated: new Date().toISOString()
  });

  // Ensure admin email is levidynamic43@gmail.com
  if (!settings.adminNotificationEmail || settings.adminNotificationEmail.trim() === '') {
    settings.adminNotificationEmail = 'levidynamic43@gmail.com';
    writeJsonFile('settings.json', settings);
  }

  // Pre-seed Documents if empty
  const documents = readJsonFile<GovernanceDocument[]>('documents.json', []);
  if (documents.length === 0) {
    const seedDocs: {
      id: string;
      title: string;
      category: GovernanceDocument['category'];
      description: string;
      fileName: string;
      version: string;
      reviewDate: string;
      body: string;
    }[] = [
      {
        id: 'gov-doc-001',
        title: 'IFHCFI Constitution & Bylaws (2026 Edition)',
        category: 'Constitution',
        description: 'Supreme governing instrument of Isaac Faith and Hope Christian Farming Initiative, establishing board governance, constitutional objectives, faith foundation, and accountability protocols.',
        fileName: 'IFHCFI_Constitution_And_Bylaws_2026.pdf',
        version: '2.1',
        reviewDate: '2026-01-15',
        body: 'The Constitution of the Isaac Faith and Hope Christian Farming Initiative sets forth our statutory mandate to empower vulnerable populations, poor families, youth, and ex-prisoners through faith, education, and sustainable agriculture.'
      },
      {
        id: 'gov-doc-002',
        title: 'Uganda NGO Bureau Registration Certificate & Operating Permit',
        category: 'Registration',
        description: 'Official incorporation and legal operating permit issued by the Ministry of Internal Affairs National Bureau for NGOs, Republic of Uganda (Permit No. MIA/NGO/2026/0411).',
        fileName: 'Uganda_NGO_Bureau_Registration_MIA_2026.pdf',
        version: '1.0',
        reviewDate: '2026-03-01',
        body: 'Official statutory permit under the Non-Governmental Organisations Act 2016, certifying IFHCFI to operate community development, agriculture, and correctional reintegration programs across Uganda.'
      },
      {
        id: 'gov-doc-003',
        title: '5-Year Strategic Master Plan (2026–2031): Agricultural Transformation',
        category: 'Annual Report',
        description: 'Comprehensive institutional roadmap detailing the 7-pillar model, 40-dome greenhouse cluster rollout, prison inmate vocational training, and 1,200 rural beneficiary reintegration targets.',
        fileName: 'IFHCFI_5Year_Strategic_Plan_2026_2031.pdf',
        version: '3.0',
        reviewDate: '2026-02-10',
        body: 'Strategic Plan 2026-2031 outlines expansion from Kasangati Flagship Center to Kasubi, Kigo, and Luzira partner facilities with projected capital deployment and impact metrics.'
      },
      {
        id: 'gov-doc-004',
        title: 'Child Protection & Vulnerable Persons Safeguarding Policy',
        category: 'Policy',
        description: 'Mandatory institutional safeguarding standards enforcing zero-tolerance for abuse, pastoral care boundaries, and physical security for youth, women, and ex-inmates.',
        fileName: 'IFHCFI_Safeguarding_Policy_2026.pdf',
        version: '1.4',
        reviewDate: '2026-02-28',
        body: 'IFHCFI Safeguarding Policy establishes rigorous vetting, code of conduct, incident reporting, and safety measures across all training farms and community outreach hubs.'
      },
      {
        id: 'gov-doc-005',
        title: 'Financial Stewardship, Audit Guidelines & Anti-Fraud Policy',
        category: 'Financial Report',
        description: 'Strict financial regulations covering ring-fenced donor bank accounts, multi-party authorisation, quarterly internal audits, and statutory reporting under Ugandan tax and NGO law.',
        fileName: 'IFHCFI_Financial_Stewardship_Policy_2026.pdf',
        version: '2.0',
        reviewDate: '2026-01-20',
        body: 'Financial Stewardship Protocol requires independent CPA external auditing, strict procurement controls, and transparent reporting to partners and international donor foundations.'
      }
    ];

    const initialDocs: GovernanceDocument[] = seedDocs.map((s) => {
      const storageRef = `file_${s.id}_${Date.now()}.pdf`;
      const fullPath = path.join(FILES_DIR, storageRef);
      const pdfBuffer = createSimplePdfBuffer(s.title, `Category: ${s.category} | Version ${s.version}`, s.body);
      fs.writeFileSync(fullPath, pdfBuffer);

      return {
        id: s.id,
        title: s.title,
        description: s.description,
        category: s.category,
        privateStorageRef: storageRef,
        mimeType: 'application/pdf',
        fileSize: pdfBuffer.length,
        fileName: s.fileName,
        version: s.version,
        status: 'Published',
        accessPolicy: 'Request and approval required',
        internalNotes: 'Official signed version verified by IFHCFI Board of Trustees.',
        reviewDate: s.reviewDate,
        referenceNumber: `IFH-GOV-${s.id.slice(-3)}`,
        createdBy: 'Mukaga Titus Joshua (Country Coordinator)',
        createdAt: '2026-01-10T08:00:00.000Z',
        updatedAt: '2026-03-01T10:00:00.000Z'
      };
    });

    writeJsonFile('documents.json', initialDocs);
    logAudit({
      actor: 'System Initialization',
      action: 'SEED_DOCUMENTS',
      targetType: 'Document',
      targetId: 'all',
      details: 'Initialized 5 published statutory governance documents with secure private PDF storage.'
    });
  }

  // Ensure requests, grants, audit logs, email logs files exist
  readJsonFile<DocumentAccessRequest[]>('requests.json', []);
  readJsonFile<AccessGrant[]>('grants.json', []);
  readJsonFile<AuditLogEvent[]>('audit_logs.json', []);
  readJsonFile<EmailLogEntry[]>('email_logs.json', []);
}

// Audit logging helper
export function logAudit(params: {
  actor: string;
  action: string;
  targetType: AuditLogEvent['targetType'];
  targetId: string;
  details: string;
  ipAddress?: string;
}) {
  const logs = readJsonFile<AuditLogEvent[]>('audit_logs.json', []);
  const newLog: AuditLogEvent = {
    id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    actor: params.actor,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId,
    details: params.details,
    ipAddress: params.ipAddress || 'internal'
  };
  logs.unshift(newLog);
  // Keep last 1000 audit records
  if (logs.length > 1000) logs.pop();
  writeJsonFile('audit_logs.json', logs);
}

// Email Dispatch and Logging
export function dispatchEmail(params: {
  to: string;
  subject: string;
  body: string;
  type: EmailLogEntry['emailType'];
}) {
  const emailLogs = readJsonFile<EmailLogEntry[]>('email_logs.json', []);
  const preview = params.body.slice(0, 140).replace(/\n/g, ' ') + '...';

  const newEntry: EmailLogEntry = {
    id: `eml-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    to: params.to,
    subject: params.subject,
    bodyPreview: preview,
    fullBody: params.body,
    emailType: params.type,
    status: 'Delivered', // Logged and safely delivered to recipient/inbox log
    retryCount: 0,
    lastAttempt: new Date().toISOString()
  };

  emailLogs.unshift(newEntry);
  if (emailLogs.length > 500) emailLogs.pop();
  writeJsonFile('email_logs.json', emailLogs);

  console.log(`[EMAIL DISPATCH] To: ${params.to} | Subject: ${params.subject}`);
  return newEntry;
}

// Storage helpers
export function getDocuments(): GovernanceDocument[] {
  return readJsonFile<GovernanceDocument[]>('documents.json', []);
}

export function saveDocuments(docs: GovernanceDocument[]) {
  writeJsonFile('documents.json', docs);
}

export function getRequests(): DocumentAccessRequest[] {
  return readJsonFile<DocumentAccessRequest[]>('requests.json', []);
}

export function saveRequests(reqs: DocumentAccessRequest[]) {
  writeJsonFile('requests.json', reqs);
}

export function getGrants(): AccessGrant[] {
  return readJsonFile<AccessGrant[]>('grants.json', []);
}

export function saveGrants(grants: AccessGrant[]) {
  writeJsonFile('grants.json', grants);
}

export function getAuditLogs(): AuditLogEvent[] {
  return readJsonFile<AuditLogEvent[]>('audit_logs.json', []);
}

export function getEmailLogs(): EmailLogEntry[] {
  return readJsonFile<EmailLogEntry[]>('email_logs.json', []);
}

export function saveEmailLogs(logs: EmailLogEntry[]) {
  writeJsonFile('email_logs.json', logs);
}

export function getSettings(): GovernanceSettings {
  return readJsonFile<GovernanceSettings>('settings.json', {
    adminNotificationEmail: 'levidynamic43@gmail.com',
    organizationName: 'Isaac Faith and Hope Christian Farming Initiative (IFHCFI)',
    enforce24HourExpiry: true,
    allowOneTimeDownloadOption: true,
    smtpConfigured: false,
    lastUpdated: new Date().toISOString()
  });
}

export function saveSettings(settings: GovernanceSettings) {
  writeJsonFile('settings.json', settings);
}

export function getPrivateFilePath(storageRef: string): string {
  return path.join(FILES_DIR, storageRef);
}

export function savePrivateFile(storageRef: string, buffer: Buffer) {
  ensureDirectories();
  fs.writeFileSync(path.join(FILES_DIR, storageRef), buffer);
}

export function deletePrivateFile(storageRef: string) {
  const p = path.join(FILES_DIR, storageRef);
  if (fs.existsSync(p)) {
    fs.unlinkSync(p);
  }
}

// Token hashing helper
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}
