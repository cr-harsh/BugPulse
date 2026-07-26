/**
 * Parses browser and operating system names from a User-Agent string.
 * Keeps dependency-free.
 * 
 * @param {string} userAgentString 
 * @returns {{ browser: string, operatingSystem: string }}
 */
export const parseUserAgent = (userAgentString = '') => {
  const ua = userAgentString.toLowerCase();

  let browser = 'Unknown Browser';
  if (ua.includes('firefox')) {
    browser = 'Firefox';
  } else if (ua.includes('chrome') && !ua.includes('chromium') && !ua.includes('edg') && !ua.includes('opr')) {
    browser = 'Chrome';
  } else if (ua.includes('safari') && !ua.includes('chrome') && !ua.includes('chromium')) {
    browser = 'Safari';
  } else if (ua.includes('edg')) {
    browser = 'Edge';
  } else if (ua.includes('opr') || ua.includes('opera')) {
    browser = 'Opera';
  } else if (ua.includes('msie') || ua.includes('trident')) {
    browser = 'Internet Explorer';
  }

  let operatingSystem = 'Unknown OS';
  if (ua.includes('windows')) {
    operatingSystem = 'Windows';
  } else if (ua.includes('macintosh') || ua.includes('mac os x') || ua.includes('mac os')) {
    operatingSystem = 'macOS';
  } else if (ua.includes('linux')) {
    operatingSystem = 'Linux';
  } else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
    operatingSystem = 'iOS';
  } else if (ua.includes('android')) {
    operatingSystem = 'Android';
  }

  return { browser, operatingSystem };
};
