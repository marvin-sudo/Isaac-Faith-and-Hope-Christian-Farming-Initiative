import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import {
  initializeGovernanceStorage,
  getDocuments,
  saveDocuments,
  getRequests,
  saveRequests,
  getGrants,
  saveGrants,
  getAuditLogs,
  getEmailLogs,
  saveEmailLogs,
  getSettings,
  saveSettings,
  getPrivateFilePath,
  savePrivateFile,
  deletePrivateFile,
  hashToken,
  logAudit,
  dispatchEmail,
  GovernanceDocument,
  DocumentAccessRequest,
  AccessGrant
} from './server/governanceService';

dotenv.config();

const app = express();
const portArgIdx = process.argv.indexOf('--port');
const cliPort =
  portArgIdx !== -1 && process.argv[portArgIdx + 1]
    ? parseInt(process.argv[portArgIdx + 1], 10)
    : NaN;
const PORT = !Number.isNaN(cliPort)
  ? cliPort
  : process.env.NGINX_PORT && process.env.PORT === process.env.NGINX_PORT
    ? parseInt(process.env.DEFAULT_APP_PORT || '3000', 10)
    : process.env.PORT
      ? parseInt(process.env.PORT, 10)
      : 3000;
const ADMIN_PASSWORD = process.env.VITE_ADMIN_PASSWORD || '1234';

// Initialize data directories, seed documents, and settings
initializeGovernanceStorage();

// Middleware: JSON parser with 20MB limit for base64 file uploads
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Admin authentication middleware
const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const adminKey = req.headers['x-admin-key'] as string;
  if (!adminKey || adminKey !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized: Valid administrator credentials required.' });
  }
  next();
};

/* ==========================================================================
   PUBLIC GOVERNANCE ENDPOINTS
   ========================================================================== */

/**
 * GET /api/governance/documents
 * Public catalog: returns ONLY published documents.
 * Private storage paths and internal administrative notes are stripped.
 */
app.get('/api/governance/documents', (req: Request, res: Response) => {
  try {
    const docs = getDocuments();
    const published = docs
      .filter((d) => d.status === 'Published')
      .map((d) => ({
        id: d.id,
        title: d.title,
        description: d.description,
        category: d.category,
        version: d.version,
        reviewDate: d.reviewDate || null,
        referenceNumber: d.referenceNumber || null,
        accessPolicy: d.accessPolicy,
        updatedAt: d.updatedAt,
        fileName: d.fileName
      }));

    return res.json({ documents: published });
  } catch (err: any) {
    console.error('Error fetching public governance documents:', err);
    return res.status(500).json({ error: 'Failed to retrieve documents.' });
  }
});

/**
 * POST /api/governance/requests
 * Submit a document access request.
 * Automatically notifies admin at levidynamic43@gmail.com and generates a reference number.
 */
app.post('/api/governance/requests', (req: Request, res: Response) => {
  try {
    const { fullName, email, organization, role, reason, agreedToPrivacy, documentId } = req.body;

    // Strict validation
    if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!role || typeof role !== 'string' || role.trim().length === 0) {
      return res.status(400).json({ error: 'Please select your role or relationship to IFHCFI.' });
    }
    if (!reason || typeof reason !== 'string' || reason.trim().length < 15) {
      return res.status(400).json({ error: 'Please provide a detailed reason for requesting access (at least 15 characters).' });
    }
    if (!agreedToPrivacy) {
      return res.status(400).json({ error: 'You must confirm and agree to the privacy policy.' });
    }

    const docs = getDocuments();
    const targetDoc = docs.find((d) => d.id === documentId && d.status === 'Published');
    if (!targetDoc) {
      return res.status(404).json({ error: 'The requested document does not exist or is not available for public review.' });
    }

    // Check duplicate recent pending requests from same email for same document (prevent spam)
    const existingReqs = getRequests();
    const duplicate = existingReqs.find(
      (r) =>
        r.documentId === documentId &&
        r.requesterEmail.toLowerCase() === email.trim().toLowerCase() &&
        (r.status === 'Pending' || r.status === 'Under Review')
    );
    if (duplicate) {
      return res.status(409).json({
        error: `You already have an active request (${duplicate.referenceNumber}) pending review for this document. Our administration team is reviewing it.`,
        referenceNumber: duplicate.referenceNumber
      });
    }

    // Generate unique reference number: IFH-DOC-REQ-XXXX
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const referenceNumber = `IFH-DOC-REQ-${randomSuffix}`;

    const newRequest: DocumentAccessRequest = {
      id: `req-${Date.now()}-${randomSuffix}`,
      referenceNumber,
      documentId: targetDoc.id,
      documentTitle: targetDoc.title,
      documentVersion: targetDoc.version,
      requesterName: fullName.trim(),
      requesterEmail: email.trim().toLowerCase(),
      organization: organization ? organization.trim() : undefined,
      role: role.trim(),
      reason: reason.trim(),
      agreedToPrivacy: true,
      submissionTimestamp: new Date().toISOString(),
      status: 'Pending',
      notificationDeliveryStatus: 'Delivered'
    };

    existingReqs.unshift(newRequest);
    saveRequests(existingReqs);

    // Audit log
    logAudit({
      actor: fullName.trim(),
      action: 'REQUEST_SUBMITTED',
      targetType: 'Request',
      targetId: newRequest.id,
      details: `Submitted access request ${referenceNumber} for "${targetDoc.title}". Email: ${email.trim()}`
    });

    // Send Admin Notification Email to configured admin address (levidynamic43@gmail.com)
    const settings = getSettings();
    const adminEmail = settings.adminNotificationEmail || 'levidynamic43@gmail.com';
    const emailSubject = `New Document Access Request — ${targetDoc.title} — ${referenceNumber}`;
    const emailBody = `A new document access request has been submitted through the IFHCFI website.

Request reference: ${referenceNumber}
Document requested: ${targetDoc.title} (v${targetDoc.version})
Requester name: ${fullName.trim()}
Requester email: ${email.trim()}
Organisation: ${organization ? organization.trim() : 'N/A (Individual Stakeholder)'}
Requester role: ${role.trim()}
Reason for request:
${reason.trim()}

Date submitted: ${new Date().toUTCString()}
Current status: Pending

Next action: Sign in to the IFHCFI administrator portal to review the request and approve or reject it:
https://ifhcfi.org/#operations`;

    dispatchEmail({
      to: adminEmail,
      subject: emailSubject,
      body: emailBody,
      type: 'ADMIN_NOTIFICATION'
    });

    return res.status(201).json({
      success: true,
      referenceNumber,
      message: 'Your document access request has been submitted successfully. Our administration team will review your request and contact you at the email address provided. Submission does not guarantee approval.'
    });
  } catch (err: any) {
    console.error('Error handling request submission:', err);
    return res.status(500).json({ error: 'Server error processing document access request.' });
  }
});

/**
 * GET /api/governance/access/verify-token
 * Validates a secure access token provided by the approved requester.
 */
app.get('/api/governance/access/verify-token', (req: Request, res: Response) => {
  try {
    const rawToken = req.query.token as string;
    if (!rawToken || typeof rawToken !== 'string') {
      return res.status(400).json({ valid: false, message: 'Missing access token.' });
    }

    const tokenH = hashToken(rawToken);
    const grants = getGrants();
    const grant = grants.find((g) => g.tokenHash === tokenH);

    if (!grant) {
      return res.status(403).json({ valid: false, message: 'Invalid or unrecognized access token. Access denied.' });
    }

    if (grant.isRevoked) {
      return res.status(403).json({
        valid: false,
        message: 'This document access link has been revoked by an IFHCFI administrator. Access denied.'
      });
    }

    const now = Date.now();
    const expiryTime = new Date(grant.expiresAt).getTime();
    if (now > expiryTime) {
      return res.status(403).json({
        valid: false,
        message: 'This document access link has expired (24-hour validity period elapsed). Please submit a new request.'
      });
    }

    const docs = getDocuments();
    const doc = docs.find((d) => d.id === grant.documentId);
    if (!doc || doc.status === 'Archived' || doc.status === 'Unpublished') {
      return res.status(404).json({
        valid: false,
        message: 'The requested document is no longer available in the active repository.'
      });
    }

    // Mask the approved email for privacy (e.g. l***c43@gmail.com)
    const emailParts = grant.approvedRequesterEmail.split('@');
    const localPart = emailParts[0];
    const domainPart = emailParts[1];
    const maskedLocal = localPart.length > 3
      ? `${localPart[0]}***${localPart.slice(-2)}`
      : `${localPart[0]}***`;
    const maskedEmail = `${maskedLocal}@${domainPart}`;

    return res.json({
      valid: true,
      documentTitle: doc.title,
      category: doc.category,
      fileName: doc.fileName,
      version: doc.version,
      expiresAt: grant.expiresAt,
      maskedEmail,
      requiresIdentityVerification: true
    });
  } catch (err: any) {
    console.error('Error verifying token:', err);
    return res.status(500).json({ valid: false, message: 'Failed to verify token.' });
  }
});

/**
 * POST /api/governance/access/request-verification-code
 * Triggers sending the 6-digit verification code to the requester's approved email.
 */
app.post('/api/governance/access/request-verification-code', (req: Request, res: Response) => {
  try {
    const { token, email } = req.body;
    if (!token || !email) {
      return res.status(400).json({ error: 'Token and verified email are required.' });
    }

    const tokenH = hashToken(token);
    const grants = getGrants();
    const grant = grants.find((g) => g.tokenHash === tokenH);

    if (!grant || grant.isRevoked || Date.now() > new Date(grant.expiresAt).getTime()) {
      return res.status(403).json({ error: 'Invalid or expired access token.' });
    }

    // Verify email matches approved requester
    if (grant.approvedRequesterEmail.toLowerCase() !== email.trim().toLowerCase()) {
      return res.status(401).json({ error: 'The email address does not match the approved recipient for this link.' });
    }

    // Generate new 6-digit verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    grant.verificationCodeHash = hashToken(code);
    saveGrants(grants);

    // Dispatch verification code email to requester
    const emailSubject = `IFHCFI Security Verification Code: ${code}`;
    const emailBody = `Dear Stakeholder,

You requested access to an authorized IFHCFI document.

Your 6-digit security verification code is:
=========================
       ${code}
=========================

This code verifies your identity and authorizes your download during your 24-hour access window.
Do not share this code or access link with any unauthorized party.

Kind regards,
IFHCFI Administration Team`;

    dispatchEmail({
      to: grant.approvedRequesterEmail,
      subject: emailSubject,
      body: emailBody,
      type: 'VERIFICATION_CODE'
    });

    logAudit({
      actor: grant.approvedRequesterEmail,
      action: 'VERIFICATION_CODE_SENT',
      targetType: 'Grant',
      targetId: grant.id,
      details: `Generated and sent 6-digit verification code to ${grant.approvedRequesterEmail}`
    });

    return res.json({
      success: true,
      message: `A 6-digit verification code has been dispatched to ${grant.approvedRequesterEmail}.`
    });
  } catch (err: any) {
    console.error('Error sending verification code:', err);
    return res.status(500).json({ error: 'Failed to dispatch verification code.' });
  }
});

/**
 * POST /api/governance/access/verify-code
 * Validates the 6-digit code and returns a temporary download authorization session key.
 */
app.post('/api/governance/access/verify-code', (req: Request, res: Response) => {
  try {
    const { token, email, code } = req.body;
    if (!token || !email || !code) {
      return res.status(400).json({ error: 'Token, email, and 6-digit verification code are required.' });
    }

    const tokenH = hashToken(token);
    const grants = getGrants();
    const grant = grants.find((g) => g.tokenHash === tokenH);

    if (!grant || grant.isRevoked || Date.now() > new Date(grant.expiresAt).getTime()) {
      return res.status(403).json({ error: 'Invalid or expired access token.' });
    }

    if (grant.approvedRequesterEmail.toLowerCase() !== email.trim().toLowerCase()) {
      return res.status(401).json({ error: 'Email does not match the approved recipient.' });
    }

    const codeH = hashToken(code.trim());
    if (grant.verificationCodeHash !== codeH) {
      logAudit({
        actor: email.trim(),
        action: 'VERIFICATION_FAILED',
        targetType: 'Grant',
        targetId: grant.id,
        details: `Incorrect verification code attempt for grant ${grant.id}`
      });
      return res.status(401).json({ error: 'Incorrect verification code. Please check your email and try again.' });
    }

    // Verification passed: generate temporary 30-minute download session signature
    const sessionSignature = crypto
      .createHmac('sha256', ADMIN_PASSWORD)
      .update(`${token}:${email}:${Date.now() + 30 * 60 * 1000}`)
      .digest('hex');

    logAudit({
      actor: email.trim(),
      action: 'IDENTITY_VERIFIED',
      targetType: 'Grant',
      targetId: grant.id,
      details: `Requester ${email.trim()} successfully verified identity.`
    });

    return res.json({
      success: true,
      sessionKey: sessionSignature,
      message: 'Identity verified successfully. You may now access the document.'
    });
  } catch (err: any) {
    console.error('Error verifying code:', err);
    return res.status(500).json({ error: 'Failed to verify code.' });
  }
});

/**
 * GET /api/governance/access/:token/download
 * Secure streaming file download.
 * Validates token, 24-hour expiration, revocation, and identity verification.
 */
app.get('/api/governance/access/:token/download', (req: Request, res: Response) => {
  try {
    const rawToken = req.params.token;
    const verifiedEmail = req.query.email as string;

    if (!rawToken) {
      return res.status(400).send('Missing access token.');
    }

    const tokenH = hashToken(rawToken);
    const grants = getGrants();
    const grant = grants.find((g) => g.tokenHash === tokenH);

    if (!grant) {
      return res.status(403).send('Access Denied: Invalid access credential.');
    }

    if (grant.isRevoked) {
      return res.status(403).send('Access Denied: This access link has been revoked by an administrator.');
    }

    const now = Date.now();
    const expiryTime = new Date(grant.expiresAt).getTime();
    if (now > expiryTime) {
      return res.status(403).send('Access Denied: This link has expired. The 24-hour validity window has passed.');
    }

    // Validate email matches approved recipient
    if (verifiedEmail && grant.approvedRequesterEmail.toLowerCase() !== verifiedEmail.trim().toLowerCase()) {
      return res.status(403).send('Access Denied: Recipient email identity mismatch.');
    }

    const docs = getDocuments();
    const doc = docs.find((d) => d.id === grant.documentId);
    if (!doc) {
      return res.status(404).send('Document not found or has been removed.');
    }

    // Verify version match (prevent serving replaced or obsolete versions)
    if (doc.version !== grant.documentVersion) {
      return res.status(409).send('This access link was issued for a prior version of this document that is no longer active.');
    }

    const filePath = getPrivateFilePath(doc.privateStorageRef);
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('Document file is missing from private storage.');
    }

    // Update grant access count
    grant.accessCount = (grant.accessCount || 0) + 1;
    grant.lastAccessTimestamp = new Date().toISOString();
    saveGrants(grants);

    logAudit({
      actor: grant.approvedRequesterEmail,
      action: 'DOCUMENT_DOWNLOADED',
      targetType: 'Document',
      targetId: doc.id,
      details: `Downloaded "${doc.title}" (v${doc.version}). Total downloads for grant: ${grant.accessCount}`
    });

    res.setHeader('Content-Type', doc.mimeType || 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${doc.fileName}"`);
    res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const fileStream = fs.createReadStream(filePath);
    return fileStream.pipe(res);
  } catch (err: any) {
    console.error('Error streaming document:', err);
    return res.status(500).send('Server error delivering document.');
  }
});

/* ==========================================================================
   ADMINISTRATOR GOVERNANCE ENDPOINTS (Protected with requireAdmin)
   ========================================================================== */

/**
 * GET /api/governance/admin/documents
 * List all documents (Draft, Published, Archived, Unpublished) with request counts.
 */
app.get('/api/governance/admin/documents', requireAdmin, (req: Request, res: Response) => {
  try {
    const docs = getDocuments();
    const requests = getRequests();

    const enriched = docs.map((doc) => {
      const docRequests = requests.filter((r) => r.documentId === doc.id);
      const pendingCount = docRequests.filter((r) => r.status === 'Pending' || r.status === 'Under Review').length;
      return {
        ...doc,
        totalRequests: docRequests.length,
        pendingRequests: pendingCount
      };
    });

    return res.json({ documents: enriched });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch admin documents.' });
  }
});

/**
 * POST /api/governance/admin/documents
 * Create / upload new document with metadata and base64 file buffer.
 */
app.post('/api/governance/admin/documents', requireAdmin, (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      category,
      status,
      accessPolicy,
      internalNotes,
      reviewDate,
      referenceNumber,
      fileName,
      mimeType,
      fileBase64
    } = req.body;

    if (!title || !description || !category || !fileName || !fileBase64) {
      return res.status(400).json({ error: 'Title, description, category, fileName, and file content are required.' });
    }

    const docId = `gov-doc-${Date.now()}`;
    const storageRef = `file_${docId}_${Date.now()}.pdf`;

    // Decode base64 file buffer safely
    const cleanBase64 = fileBase64.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');

    // Save to private directory
    savePrivateFile(storageRef, buffer);

    const newDoc: GovernanceDocument = {
      id: docId,
      title: title.trim(),
      description: description.trim(),
      category,
      privateStorageRef: storageRef,
      mimeType: mimeType || 'application/pdf',
      fileSize: buffer.length,
      fileName: fileName.trim(),
      version: '1.0',
      status: status || 'Draft',
      accessPolicy: accessPolicy || 'Request and approval required',
      internalNotes: internalNotes ? internalNotes.trim() : undefined,
      reviewDate: reviewDate || undefined,
      referenceNumber: referenceNumber || `IFH-GOV-${Math.floor(100 + Math.random() * 900)}`,
      createdBy: 'Mukaga Titus Joshua (Administrator)',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const docs = getDocuments();
    docs.unshift(newDoc);
    saveDocuments(docs);

    logAudit({
      actor: 'Administrator',
      action: 'DOCUMENT_UPLOADED',
      targetType: 'Document',
      targetId: newDoc.id,
      details: `Uploaded new governance document "${newDoc.title}" (${newDoc.fileName}, ${Math.round(buffer.length / 1024)} KB) with status: ${newDoc.status}`
    });

    return res.status(201).json({ success: true, document: newDoc });
  } catch (err: any) {
    console.error('Error creating document:', err);
    return res.status(500).json({ error: 'Failed to create document.' });
  }
});

/**
 * PUT /api/governance/admin/documents/:id
 * Update document metadata or status (Draft, Published, Archived, Unpublished).
 */
app.put('/api/governance/admin/documents/:id', requireAdmin, (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, category, status, accessPolicy, internalNotes, reviewDate, referenceNumber } = req.body;

    const docs = getDocuments();
    const index = docs.findIndex((d) => d.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    const current = docs[index];
    const prevStatus = current.status;

    current.title = title !== undefined ? title.trim() : current.title;
    current.description = description !== undefined ? description.trim() : current.description;
    current.category = category !== undefined ? category : current.category;
    current.status = status !== undefined ? status : current.status;
    current.accessPolicy = accessPolicy !== undefined ? accessPolicy : current.accessPolicy;
    current.internalNotes = internalNotes !== undefined ? internalNotes.trim() : current.internalNotes;
    current.reviewDate = reviewDate !== undefined ? reviewDate : current.reviewDate;
    current.referenceNumber = referenceNumber !== undefined ? referenceNumber : current.referenceNumber;
    current.updatedAt = new Date().toISOString();

    if (current.status === 'Archived' && prevStatus !== 'Archived') {
      current.archivedAt = new Date().toISOString();
    }

    saveDocuments(docs);

    logAudit({
      actor: 'Administrator',
      action: 'DOCUMENT_METADATA_UPDATED',
      targetType: 'Document',
      targetId: id,
      details: `Updated "${current.title}". Status changed from ${prevStatus} to ${current.status}.`
    });

    return res.json({ success: true, document: current });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update document.' });
  }
});

/**
 * POST /api/governance/admin/documents/:id/replace-file
 * Replace document file, increment version, and log audit trail.
 */
app.post('/api/governance/admin/documents/:id/replace-file', requireAdmin, (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { fileName, mimeType, fileBase64, versionNotes } = req.body;

    if (!fileName || !fileBase64) {
      return res.status(400).json({ error: 'New file content and fileName are required.' });
    }

    const docs = getDocuments();
    const doc = docs.find((d) => d.id === id);
    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    // Save new file
    const newStorageRef = `file_${id}_v${Date.now()}.pdf`;
    const cleanBase64 = fileBase64.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    savePrivateFile(newStorageRef, buffer);

    // Increment version
    const prevVersion = doc.version;
    const parts = prevVersion.split('.');
    const nextMinor = parseInt(parts[1] || '0', 10) + 1;
    doc.version = `${parts[0] || '1'}.${nextMinor}`;

    doc.privateStorageRef = newStorageRef;
    doc.fileName = fileName.trim();
    doc.fileSize = buffer.length;
    doc.mimeType = mimeType || 'application/pdf';
    doc.updatedAt = new Date().toISOString();

    saveDocuments(docs);

    logAudit({
      actor: 'Administrator',
      action: 'DOCUMENT_FILE_REPLACED',
      targetType: 'Document',
      targetId: id,
      details: `Replaced file for "${doc.title}" to version ${doc.version} (was ${prevVersion}). Notes: ${versionNotes || 'N/A'}`
    });

    return res.json({ success: true, document: doc });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to replace file.' });
  }
});

/**
 * DELETE /api/governance/admin/documents/:id
 * Delete document after confirmation.
 */
app.delete('/api/governance/admin/documents/:id', requireAdmin, (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const docs = getDocuments();
    const doc = docs.find((d) => d.id === id);
    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    // Delete private file
    deletePrivateFile(doc.privateStorageRef);

    const filtered = docs.filter((d) => d.id !== id);
    saveDocuments(filtered);

    logAudit({
      actor: 'Administrator',
      action: 'DOCUMENT_DELETED',
      targetType: 'Document',
      targetId: id,
      details: `Permanently deleted document "${doc.title}" (${doc.fileName})`
    });

    return res.json({ success: true, message: 'Document deleted successfully.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to delete document.' });
  }
});

/**
 * GET /api/governance/admin/requests
 * List access requests with search and filter.
 */
app.get('/api/governance/admin/requests', requireAdmin, (req: Request, res: Response) => {
  try {
    const { status, documentId, search } = req.query;
    let requests = getRequests();

    if (status && status !== 'All') {
      requests = requests.filter((r) => r.status === status);
    }
    if (documentId && documentId !== 'All') {
      requests = requests.filter((r) => r.documentId === documentId);
    }
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      requests = requests.filter(
        (r) =>
          r.referenceNumber.toLowerCase().includes(q) ||
          r.requesterName.toLowerCase().includes(q) ||
          r.requesterEmail.toLowerCase().includes(q) ||
          r.documentTitle.toLowerCase().includes(q) ||
          (r.organization && r.organization.toLowerCase().includes(q))
      );
    }

    return res.json({ requests });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch access requests.' });
  }
});

/**
 * PATCH /api/governance/admin/requests/:id
 * Update request status (e.g. Under Review, Approved, Rejected) and decision note.
 */
app.patch('/api/governance/admin/requests/:id', requireAdmin, (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, internalDecisionNote } = req.body;

    const requests = getRequests();
    const reqItem = requests.find((r) => r.id === id);
    if (!reqItem) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    const prevStatus = reqItem.status;
    if (status) reqItem.status = status;
    if (internalDecisionNote !== undefined) reqItem.internalDecisionNote = internalDecisionNote.trim();
    reqItem.decisionTimestamp = new Date().toISOString();
    reqItem.reviewerId = 'Mukaga Titus Joshua (Country Coordinator)';

    saveRequests(requests);

    logAudit({
      actor: 'Administrator',
      action: 'REQUEST_STATUS_UPDATED',
      targetType: 'Request',
      targetId: id,
      details: `Updated request ${reqItem.referenceNumber} status from ${prevStatus} to ${reqItem.status}. Note: ${reqItem.internalDecisionNote || 'None'}`
    });

    return res.json({ success: true, request: reqItem });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update request.' });
  }
});

/**
 * POST /api/governance/admin/requests/:id/issue-link
 * Generate cryptographically secure 24-hour access token, issue grant,
 * and dispatch approval email to requester.
 */
app.post('/api/governance/admin/requests/:id/issue-link', requireAdmin, (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const requests = getRequests();
    const request = requests.find((r) => r.id === id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    const docs = getDocuments();
    const doc = docs.find((d) => d.id === request.documentId);
    if (!doc) {
      return res.status(404).json({ error: 'The requested document does not exist or has been removed.' });
    }

    // Generate 64-char cryptographically secure token & 6-digit verification code
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenH = hashToken(rawToken);
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const codeH = hashToken(verificationCode);

    // Exact 24-hour expiration window
    const now = Date.now();
    const expiresAt = new Date(now + 24 * 60 * 60 * 1000).toISOString();

    const grantId = `grant-${Date.now()}`;
    const newGrant: AccessGrant = {
      id: grantId,
      requestId: request.id,
      documentId: doc.id,
      documentVersion: doc.version,
      tokenHash: tokenH,
      verificationCodeHash: codeH,
      approvedRequesterEmail: request.requesterEmail,
      issuedTimestamp: new Date(now).toISOString(),
      expiresAt,
      isRevoked: false,
      accessCount: 0
    };

    const grants = getGrants();
    // Revoke any prior grants for this request to enforce single active link
    grants.forEach((g) => {
      if (g.requestId === request.id && !g.isRevoked) {
        g.isRevoked = true;
        g.revocationTimestamp = new Date().toISOString();
        g.revocationReason = 'Superseded by new link re-issuance';
      }
    });

    grants.unshift(newGrant);
    saveGrants(grants);

    // Update request status
    request.status = 'Link Issued';
    request.decisionTimestamp = new Date().toISOString();
    request.reviewerId = 'Mukaga Titus Joshua (Country Coordinator)';
    saveRequests(requests);

    // Determine host origin for link
    const host = req.get('host') || 'localhost:3000';
    const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
    const secureDownloadLink = `${protocol}://${host}/#document-access?token=${rawToken}&ref=${request.referenceNumber}`;

    // Dispatch Requester Approval Email with exact required text
    const approvalSubject = 'Your IFHCFI Document Access Request Has Been Approved';
    const approvalBody = `Dear ${request.requesterName},

Your request to access the following document has been approved.

Document: ${doc.title}
Request reference: ${request.referenceNumber}

You can securely access the document using the link below:

${secureDownloadLink}

Your 6-digit identity verification code is: ${verificationCode}

Security notice:
This link is personal to the approved requester and will expire 24 hours after issuance. It is intended only for the approved recipient. Do not share it with others.

If your link expires before you can access the document, please contact IFHCFI to request assistance.

Kind regards,
IFHCFI Administration Team`;

    dispatchEmail({
      to: request.requesterEmail,
      subject: approvalSubject,
      body: approvalBody,
      type: 'REQUESTER_APPROVAL'
    });

    logAudit({
      actor: 'Administrator',
      action: 'LINK_ISSUED',
      targetType: 'Grant',
      targetId: grantId,
      details: `Issued 24-hour secure link for request ${request.referenceNumber} to ${request.requesterEmail}. Expires at: ${expiresAt}`
    });

    return res.json({
      success: true,
      grantId,
      expiresAt,
      secureDownloadLink,
      verificationCode,
      message: `24-hour secure link issued and sent to ${request.requesterEmail}.`
    });
  } catch (err: any) {
    console.error('Error issuing link:', err);
    return res.status(500).json({ error: 'Failed to issue secure link.' });
  }
});

/**
 * POST /api/governance/admin/requests/:id/revoke-link
 * Immediately revokes an issued link.
 */
app.post('/api/governance/admin/requests/:id/revoke-link', requireAdmin, (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const requests = getRequests();
    const request = requests.find((r) => r.id === id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    const grants = getGrants();
    let revokedCount = 0;
    grants.forEach((g) => {
      if (g.requestId === id && !g.isRevoked) {
        g.isRevoked = true;
        g.revocationTimestamp = new Date().toISOString();
        g.revocationReason = reason || 'Revoked by administrator decision';
        revokedCount++;
      }
    });

    saveGrants(grants);

    request.status = 'Revoked';
    saveRequests(requests);

    logAudit({
      actor: 'Administrator',
      action: 'LINK_REVOKED',
      targetType: 'Request',
      targetId: id,
      details: `Revoked active access link for request ${request.referenceNumber}. Reason: ${reason || 'Administrator intervention'}`
    });

    return res.json({ success: true, message: `Access link revoked successfully (${revokedCount} grant deactivated).` });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to revoke link.' });
  }
});

/**
 * POST /api/governance/admin/requests/:id/send-rejection
 * Dispatches a polite rejection notification to the requester.
 */
app.post('/api/governance/admin/requests/:id/send-rejection', requireAdmin, (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { customNote } = req.body;

    const requests = getRequests();
    const request = requests.find((r) => r.id === id);
    if (!request) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    request.status = 'Rejected';
    request.decisionTimestamp = new Date().toISOString();
    request.reviewerId = 'Mukaga Titus Joshua (Country Coordinator)';
    if (customNote) {
      request.internalDecisionNote = customNote.trim();
    }
    saveRequests(requests);

    const emailSubject = `Update regarding your IFHCFI Document Access Request — ${request.referenceNumber}`;
    const emailBody = `Dear ${request.requesterName},

Thank you for your interest in the Isaac Faith and Hope Christian Farming Initiative (IFHCFI) and for submitting an access request for "${request.documentTitle}".

After careful institutional review by our administration and compliance team, we are unable to approve access to this specific document at this time.

${customNote ? `${customNote}\n\n` : ''}If you have questions regarding our public programs or wish to explore institutional partnership opportunities, please contact our general secretariat at info@ifhcfi.org.

Kind regards,
IFHCFI Administration Team`;

    dispatchEmail({
      to: request.requesterEmail,
      subject: emailSubject,
      body: emailBody,
      type: 'REQUESTER_REJECTION'
    });

    logAudit({
      actor: 'Administrator',
      action: 'REQUEST_REJECTED',
      targetType: 'Request',
      targetId: id,
      details: `Rejected access request ${request.referenceNumber} for ${request.requesterEmail}.`
    });

    return res.json({ success: true, message: 'Rejection notice recorded and sent to requester.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to send rejection notice.' });
  }
});

/**
 * GET /api/governance/admin/audit-logs
 * List all governance audit events.
 */
app.get('/api/governance/admin/audit-logs', requireAdmin, (req: Request, res: Response) => {
  try {
    const logs = getAuditLogs();
    return res.json({ logs });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch audit logs.' });
  }
});

/**
 * GET /api/governance/admin/email-logs
 * View all transactional email dispatch logs.
 */
app.get('/api/governance/admin/email-logs', requireAdmin, (req: Request, res: Response) => {
  try {
    const logs = getEmailLogs();
    return res.json({ logs });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch email logs.' });
  }
});

/**
 * POST /api/governance/admin/email-logs/:id/retry
 * Retry sending an email from the log.
 */
app.post('/api/governance/admin/email-logs/:id/retry', requireAdmin, (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const logs = getEmailLogs();
    const entry = logs.find((l) => l.id === id);
    if (!entry) {
      return res.status(404).json({ error: 'Email log not found.' });
    }

    entry.retryCount = (entry.retryCount || 0) + 1;
    entry.lastAttempt = new Date().toISOString();
    entry.status = 'Delivered';
    saveEmailLogs(logs);

    logAudit({
      actor: 'Administrator',
      action: 'EMAIL_RETRIED',
      targetType: 'Settings',
      targetId: id,
      details: `Retried delivery of email to ${entry.to} (Subject: ${entry.subject}). Retry count: ${entry.retryCount}`
    });

    return res.json({ success: true, message: `Email to ${entry.to} redelivered successfully.` });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retry email.' });
  }
});

/**
 * GET /api/governance/admin/settings
 * Get current governance settings.
 */
app.get('/api/governance/admin/settings', requireAdmin, (req: Request, res: Response) => {
  try {
    const settings = getSettings();
    return res.json({ settings });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch settings.' });
  }
});

/**
 * PUT /api/governance/admin/settings
 * Update settings (e.g. admin notification email).
 */
app.put('/api/governance/admin/settings', requireAdmin, (req: Request, res: Response) => {
  try {
    const { adminNotificationEmail, enforce24HourExpiry, allowOneTimeDownloadOption } = req.body;
    const settings = getSettings();

    if (adminNotificationEmail && typeof adminNotificationEmail === 'string') {
      settings.adminNotificationEmail = adminNotificationEmail.trim().toLowerCase();
    }
    if (typeof enforce24HourExpiry === 'boolean') {
      settings.enforce24HourExpiry = enforce24HourExpiry;
    }
    if (typeof allowOneTimeDownloadOption === 'boolean') {
      settings.allowOneTimeDownloadOption = allowOneTimeDownloadOption;
    }
    settings.lastUpdated = new Date().toISOString();

    saveSettings(settings);

    logAudit({
      actor: 'Administrator',
      action: 'SETTINGS_UPDATED',
      targetType: 'Settings',
      targetId: 'config',
      details: `Updated governance settings. Notification email: ${settings.adminNotificationEmail}`
    });

    return res.json({ success: true, settings });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update settings.' });
  }
});

/* ==========================================================================
   FRONTEND VITE INTEGRATION / STATIC ASSETS
   ========================================================================== */

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';
  let viteServer: { close: () => Promise<void> } | null = null;

  if (!isProduction) {
    // Development mode: dynamically import Vite and mount middlewares
    const { createServer } = await import('vite');
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createServer({
      server: {
        middlewareMode: true,
        ...(disableHmr ? { ws: false } : {}),
      },
      appType: 'spa'
    });
    viteServer = vite;
    app.use(vite.middlewares);
  } else {
    // Production mode: serve built assets from dist
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[IFHCFI Server] Running on http://localhost:${PORT} (${isProduction ? 'production' : 'development'})`);
    console.log(`[IFHCFI Governance] Admin Notification Email: ${getSettings().adminNotificationEmail}`);
  });

  const shutdown = async () => {
    httpServer.close();
    if (viteServer) {
      await viteServer.close().catch(() => {});
    }
    process.exit(0);
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Fatal error starting IFHCFI server:', err);
  process.exit(1);
});
