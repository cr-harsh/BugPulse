import crypto from 'crypto';

/**
 * Normalizes an error message by removing dynamic elements such as UUIDs, large IDs, and timestamps.
 * 
 * @param {string} message 
 * @returns {string} The normalized message
 */
export const normalizeMessage = (message = '') => {
  let normalized = message.toLowerCase();

  // Replace UUIDs: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  normalized = normalized.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '<uuid>');

  // Replace long numeric IDs (6 digits or more)
  normalized = normalized.replace(/\b\d{6,}\b/g, '<id>');

  // Replace ISO timestamps: e.g. 2026-07-11T03:59:13.000Z
  normalized = normalized.replace(/\b\d{4}-\d{2}-\d{2}t\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:z|[+-]\d{2}:\d{2})?\b/gi, '<timestamp>');

  // Replace simple date formats: e.g. 2026-07-11 or 11/07/2026
  normalized = normalized.replace(/\b\d{4}[-/]\d{2}[-/]\d{2}\b/g, '<date>');
  normalized = normalized.replace(/\b\d{2}[-/]\d{2}[-/]\d{4}\b/g, '<date>');

  // Replace simple time formats: e.g. 03:59:13
  normalized = normalized.replace(/\b\d{2}:\d{2}:\d{2}\b/g, '<time>');

  return normalized.trim();
};

/**
 * Extracts the first stack trace line that belongs to application code.
 * Ignores browser internal/extension frames where practical.
 * 
 * @param {string} stackTrace 
 * @returns {string} The extracted application frame
 */
export const extractApplicationFrame = (stackTrace = '') => {
  if (!stackTrace || typeof stackTrace !== 'string') {
    return '';
  }

  const frames = stackTrace.split('\n');
  for (const frame of frames) {
    const cleanFrame = frame.trim();
    if (!cleanFrame) continue;

    // Check if frame is a browser extension or native browser code or node_modules
    if (
      cleanFrame.includes('node_modules') ||
      cleanFrame.includes('chrome-extension://') ||
      cleanFrame.includes('safari-extension://') ||
      cleanFrame.includes('moz-extension://') ||
      cleanFrame.includes('anonymous') ||
      cleanFrame.includes('<anonymous>') ||
      cleanFrame.includes('native code') ||
      cleanFrame.includes('__webpack_require__') ||
      cleanFrame.includes('react-dom')
    ) {
      continue;
    }

    return cleanFrame;
  }

  // Fallback to the first non-empty frame if no application frame was identified
  for (const frame of frames) {
    const cleanFrame = frame.trim();
    if (cleanFrame) {
      return cleanFrame;
    }
  }

  return '';
};

/**
 * Generates a SHA-256 fingerprint hash for grouping similar errors together.
 * 
 * @param {string} errorType 
 * @param {string} message 
 * @param {string} stackTrace 
 * @returns {string} The SHA-256 fingerprint hash
 */
export const generateFingerprint = (errorType = '', message = '', stackTrace = '') => {
  const normMessage = normalizeMessage(message);
  const appFrame = extractApplicationFrame(stackTrace);

  // Combine: error type, normalized message, application stack frame
  const inputString = `${errorType.trim()}|${normMessage}|${appFrame}`;

  return crypto
    .createHash('sha256')
    .update(inputString)
    .digest('hex');
};
