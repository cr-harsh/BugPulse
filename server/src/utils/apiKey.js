import crypto from 'crypto';

/**
 * Generates a crypto-secure random API key with the readable prefix "bp_live_".
 * @returns {string} The generated API key
 */
export const generateApiKey = () => {
  return `bp_live_${crypto.randomBytes(24).toString('hex')}`;
};
