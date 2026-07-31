import axios from 'axios';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

class GroqService {
  constructor() {
    this.baseUrl = env.aiServiceUrl; // e.g., http://localhost:8000
  }

  /**
   * Send the latest error event to the FastAPI AI service for analysis.
   * @param {Object} event - Mongoose document (or plain object) representing the error event.
   * @returns {Object} - Structured analysis result from Groq.
   */
  async analyzeError(event) {
    try {
      const payload = {
        message: event.message,
        stackTrace: event.stackTrace,
        errorType: event.errorType,
        environment: event.environment,
        browser: event.browser,
        operatingSystem: event.operatingSystem,
        url: event.url,
        metadata: event.metadata,
      };
      const response = await axios.post(`${this.baseUrl}/analyze-error`, payload, {
        timeout: 15000,
      });
      // FastAPI's /analyze-error returns { analysis: { summary, probableRootCause, ... } }
      return response.data.analysis;
    } catch (err) {
      // Wrap any error to a consistent API error for the controller.
      const message = err.response?.data?.message || err.message || 'AI analysis failed';
      throw new ApiError(err.response?.status || 500, message);
    }
  }
}

export default new GroqService();
