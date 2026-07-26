/**
 * Detects the severity level based on keywords in the errorType and message.
 * 
 * Rules:
 * - critical: contains "fatal", "oom", "application crash"
 * - high: contains "uncaught exception", "authentication failure", "payment failure"
 * - medium: contains "api error", "timeout", "network" (default)
 * - low: contains "warning", "validation"
 * 
 * @param {string} errorType 
 * @param {string} message 
 * @returns {('critical'|'high'|'medium'|'low')}
 */
export const detectSeverity = (errorType = '', message = '') => {
  const searchStr = `${errorType} ${message}`.toLowerCase();

  if (
    searchStr.includes('fatal') ||
    searchStr.includes('oom') ||
    searchStr.includes('application crash')
  ) {
    return 'critical';
  }

  if (
    searchStr.includes('uncaught exception') ||
    searchStr.includes('authentication failure') ||
    searchStr.includes('payment failure')
  ) {
    return 'high';
  }

  if (
    searchStr.includes('api error') ||
    searchStr.includes('timeout') ||
    searchStr.includes('network')
  ) {
    return 'medium';
  }

  if (
    searchStr.includes('warning') ||
    searchStr.includes('validation')
  ) {
    return 'low';
  }

  return 'medium'; // Default fallback
};
