import Project from '../models/Project.js';
import Issue from '../models/Issue.js';
import ErrorEvent from '../models/ErrorEvent.js';
import ApiError from '../utils/ApiError.js';
import { parseUserAgent } from '../utils/userAgentParser.js';
import { generateFingerprint } from '../utils/generateFingerprint.js';
import { detectSeverity } from '../utils/detectSeverity.js';

/**
 * Processes an ingested error event from the SDK.
 * 
 * @param {string} apiKey 
 * @param {Object} payload 
 * @param {string} reqUserAgent 
 * @returns {Promise<{issueId: string, eventId: string, createdNewIssue: boolean}>}
 */
export const processIngestedEvent = async (apiKey, payload, reqUserAgent = '') => {
  // 1. Authenticate API key and find project
  const project = await Project.findOne({ apiKey });
  if (!project) {
    throw new ApiError(401, 'Authentication failed — invalid API key');
  }

  // 2. Validate payload
  const {
    message = 'Unknown error',
    errorType = 'Error',
    stackTrace = '',
    url = '',
    environment,
    userAgent: payloadUserAgent,
    timestamp,
    metadata = {},
  } = payload;

  const finalUserAgent = payloadUserAgent || reqUserAgent || '';

  // 3. Parse browser & operating system
  const { browser, operatingSystem } = parseUserAgent(finalUserAgent);

  // 4. Generate fingerprint
  const fingerprint = generateFingerprint(errorType, message, stackTrace);

  // 5. Detect severity
  const severity = detectSeverity(errorType, message);

  // 6. Find existing Issue or initialize a new one
  let issue = await Issue.findOne({ project: project._id, fingerprint });
  let createdNewIssue = false;

  const eventTime = timestamp ? new Date(timestamp) : new Date();

  if (issue) {
    // If Issue exists, update counts and timestamps
    issue.occurrenceCount += 1;
    issue.lastSeen = eventTime;
    // Note: issue.latestEvent will be set below after we create the ErrorEvent
  } else {
    // Create new grouped Issue
    const title = errorType ? `${errorType}: ${message}` : message;
    issue = new Issue({
      project: project._id,
      fingerprint,
      title: title.length > 255 ? title.substring(0, 252) + '...' : title,
      errorType,
      normalizedMessage: message,
      severity,
      status: 'unresolved',
      occurrenceCount: 1,
      firstSeen: eventTime,
      lastSeen: eventTime,
    });
    createdNewIssue = true;
    await issue.save();
  }

  // 7. Store the ErrorEvent
  const errorEvent = new ErrorEvent({
    project: project._id,
    issue: issue._id,
    message,
    errorType,
    stackTrace,
    url,
    environment: environment || project.environment || 'production',
    browser,
    operatingSystem,
    userAgent: finalUserAgent,
    timestamp: eventTime,
    metadata: metadata || {},
  });

  await errorEvent.save();

  // 8. Update issue's latestEvent reference and save
  issue.latestEvent = errorEvent._id;
  await issue.save();

  return {
    issueId: issue._id,
    eventId: errorEvent._id,
    createdNewIssue,
  };
};
