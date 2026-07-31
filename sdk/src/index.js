let isInitialized = false;
let config = {
  apiKey: '',
  endpoint: 'http://localhost:5000/api/events',
  environment: 'production',
};
let isReporting = false;

const BugPulse = {
  /**
   * Initializes the BugPulse SDK and binds global error listeners.
   * Ensures listeners are bound only once.
   * 
   * @param {Object} userConfig 
   * @param {string} userConfig.apiKey - The project API key.
   * @param {string} [userConfig.endpoint] - The API endpoint to send errors to.
   * @param {string} [userConfig.environment] - The target application environment.
   */
  init(userConfig = {}) {
    if (isInitialized) {
      console.warn('[BugPulse SDK] Already initialized.');
      return;
    }

    if (!userConfig.apiKey) {
      console.error('[BugPulse SDK] Initialization failed: apiKey is required.');
      return;
    }

    config = {
      ...config,
      ...userConfig,
    };

    isInitialized = true;

    // 1. Capture global uncaught runtime errors
    window.addEventListener('error', (event) => {
      console.log('[BugPulse SDK] Global error captured:', event.message);
      // If error object is not present, construct one from message/filename/lineno
      if (!event.error) {
        const fallbackError = new Error(event.message || 'Unknown global error');
        fallbackError.stack = `${event.message || 'Unknown global error'}\n  at ${event.filename || 'unknown'}:${event.lineno || 0}:${event.colno || 0}`;
        this.captureException(fallbackError);
        return;
      }
      this.captureException(event.error);
    });

    // 2. Capture unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason;
      if (reason instanceof Error) {
        this.captureException(reason);
      } else {
        const errorMsg = reason 
          ? (typeof reason === 'object' ? JSON.stringify(reason) : String(reason)) 
          : 'Unhandled promise rejection';
        const fallbackError = new Error(errorMsg);
        fallbackError.name = 'UnhandledRejection';
        this.captureException(fallbackError);
      }
    });

    console.log('[BugPulse SDK] Initialized successfully. Environment:', config.environment);
  },

  /**
   * Manually reports a captured exception to BugPulse.
   * Prevents recursive calls and catches network failures.
   * 
   * @param {Error|Object} error 
   * @param {Object} [metadata] 
   */
  async captureException(error, metadata = {}) {
    if (!isInitialized) {
      console.warn('[BugPulse SDK] Call init() before capturing exceptions.');
      return;
    }

    if (isReporting) {
      // Prevent recursive reporting loop
      return;
    }

    isReporting = true;

    try {
      const payload = {
        message: error?.message || String(error || 'Unknown error'),
        errorType: error?.name || 'Error',
        stackTrace: error?.stack || '',
        url: window.location.href,
        environment: config.environment,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        metadata: metadata || {},
      };

      console.log('[BugPulse SDK] Sending payload:', payload);

      const response = await fetch(config.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.error(`[BugPulse SDK] Failed to report error. Status: ${response.status}`);
      }
    } catch (err) {
      // Catch any network or parse failures silently to ensure we never crash the host application
      console.error('[BugPulse SDK] Network error reporting exception:', err);
    } finally {
      isReporting = false;
    }
  },
};

export default BugPulse;
