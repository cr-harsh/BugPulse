# BugPulse SDK

JavaScript error-monitoring SDK for BugPulse. This package captures and reports runtime errors from your web applications.

---

## Installation

```bash
npm install @bugpulse/sdk
```

Or copy the `src/index.js` file directly into your source directory for local imports.

---

## Usage

Initialize the SDK as early as possible in your application's lifecycle (e.g., in your entry file like `index.js` or `main.jsx`):

```javascript
import BugPulse from '@bugpulse/sdk';

BugPulse.init({
  apiKey: 'bp_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  environment: 'production',
  endpoint: 'http://localhost:5000/api/events'
});
```

### Manual Exception Capture

You can manually report errors in your `try/catch` blocks:

```javascript
try {
  performUnsafeAction();
} catch (error) {
  // Capture the error with optional custom metadata
  BugPulse.captureException(error, {
    userId: 'user_123',
    plan: 'premium'
  });
}
```

### Automatic Error Capture

Once initialized, the SDK automatically attaches listeners for:
1. **Uncaught Exceptions** (`window.onerror` / `window.error` event)
2. **Unhandled Promise Rejections** (`window.onunhandledrejection` / `window.unhandledrejection` event)

---

## Features & Safeguards

- **Dependency-Free**: Made using pure vanilla JavaScript browser APIs. Never pulls external dependencies (uses standard browser `fetch`).
- **Idempotent Listeners**: Calling `BugPulse.init()` multiple times will log a warning and avoid registering duplicate global event listeners.
- **Recursion Guard**: Prevents infinite error reporting loops. If an error occurs inside the SDK's reporting handler or during the `fetch` transmission, it will be caught and ignored, preventing further loops.
- **Fail-Safe**: All API-calling routines are isolated. Network transmission failures or HTTP failures will never crash the host application.

---

## License

MIT
