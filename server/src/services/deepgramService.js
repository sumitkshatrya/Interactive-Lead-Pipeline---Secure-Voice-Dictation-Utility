const { DeepgramClient } = require('@deepgram/sdk');
const { DEEPGRAM_API_KEY, DEEPGRAM_MODEL } = require('../config/env');

/**
 * Initializes and returns a Deepgram client instance for SDK v5+.
 */
function getClient() {
  const apiKey = DEEPGRAM_API_KEY || process.env.DEEPGRAM_API_KEY;

  if (!apiKey) {
    return null; // Return null if API key is missing
  }

  // SDK v5 expects an options object containing apiKey
  return new DeepgramClient({
    apiKey,
    baseUrl: process.env.DEEPGRAM_API_URL || 'https://api.deepgram.com',
  });
}

/**
 * Transcribes an audio buffer using the Deepgram API.
 *
 * @param {Buffer} buffer The audio data to transcribe.
 * @param {string} mimetype The mimetype of the audio data (e.g., 'audio/webm').
 * @returns {Promise<object>} The transcription result from Deepgram.
 */
async function transcribeAudioBuffer(buffer, mimetype) {
  const deepgram = getClient();
  if (!deepgram) {
    const error = new Error('Deepgram API key is not configured on the server.');
    error.statusCode = 500;
    throw error;
  }

  const options = {
    model: DEEPGRAM_MODEL || 'nova-3',
    smart_format: true,
    punctuate: true,
    mimetype: mimetype || 'audio/webm',
  };

  try {
    // SDK v5 namespace: listen.v1.media (or fallback to listen.prerecorded if available)
    const listenService =
      deepgram.listen?.v1?.media || deepgram.listen?.prerecorded;

    if (!listenService) {
      throw new Error('Could not resolve transcription service on Deepgram client.');
    }

    const response = await listenService.transcribeFile(buffer, options);

    // In v5, response is returned directly (or wrapped in result)
    const result = response.result || response;

    if (result) {
      return result;
    }

    throw new Error('Transcription returned no result.');
  } catch (err) {
    if (err.statusCode) {
      throw err;
    }

    const networkError = new Error(`Voice transcription provider error: ${err.message}`);
    networkError.statusCode = 502;
    throw networkError;
  }
}

/**
 * Extracts the transcript string from various Deepgram response shapes.
 * @param {object} response The Deepgram API response.
 * @returns {string} The trimmed transcript.
 */
function getTranscript(response) {
  const res = response.result || response;
  return res?.results?.channels?.[0]?.alternatives?.[0]?.transcript?.trim() || '';
}

module.exports = { transcribeAudioBuffer, getTranscript };