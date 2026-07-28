import { DeepgramClient } from '@deepgram/sdk';
import { env } from '../config/env.js';
import { AppError } from '../utils/appError.js';

class DeepgramServiceError extends AppError {
  constructor(message, statusCode = 502, cause = undefined) {
    super(message, statusCode);
    this.name = 'DeepgramServiceError';

    if (cause) {
      this.cause = cause;
    }
  }
}

const deepgram =
  env.DEEPGRAM_API_KEY &&
  env.DEEPGRAM_API_KEY !== 'deepgram-placeholder'
    ? new DeepgramClient({
        apiKey: env.DEEPGRAM_API_KEY,
      })
    : null;

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

function getNetworkErrorCode(error) {
  const possibleErrors = [
    error,
    error?.cause,
    error?.cause?.cause,
  ];

  for (const err of possibleErrors) {
    if (err?.code) {
      return err.code;
    }

    if (Array.isArray(err?.errors)) {
      const nested = err.errors.find((item) => item?.code);

      if (nested?.code) {
        return nested.code;
      }
    }
  }

  return null;
}

function isRetryableNetworkError(error) {
  const code = getNetworkErrorCode(error);

  return [
    'ETIMEDOUT',
    'ECONNRESET',
    'ECONNREFUSED',
    'ENOTFOUND',
    'EAI_AGAIN',
    'UND_ERR_CONNECT_TIMEOUT',
    'UND_ERR_SOCKET',
  ].includes(code);
}

export async function transcribeAudioBuffer(
  audioBuffer,
  maxRetries = 3
) {
  if (!deepgram) {
    throw new DeepgramServiceError(
      'Deepgram API key is not configured.',
      503
    );
  }

  if (!Buffer.isBuffer(audioBuffer) || audioBuffer.length === 0) {
    throw new DeepgramServiceError(
      'Invalid or empty audio buffer.',
      400
    );
  }

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(
        `[Deepgram] Transcription attempt ${attempt}/${maxRetries}`
      );

      const result =
        await deepgram.listen.v1.media.transcribeFile(
          audioBuffer,
          {
            model: env.DEEPGRAM_MODEL,
            smart_format: true,
            punctuate: true,
          }
        );

      const transcript =
        result?.results?.channels?.[0]?.alternatives?.[0]
          ?.transcript;

      if (!transcript?.trim()) {
        throw new DeepgramServiceError(
          'No speech detected in audio.',
          400
        );
      }

      console.log('[Deepgram] Transcription successful');

      return transcript.trim();
    } catch (error) {
      if (error instanceof DeepgramServiceError) {
        throw error;
      }

      const networkCode = getNetworkErrorCode(error);

      console.error('[Deepgram] Request failed:', {
        attempt,
        message: error?.message,
        networkCode,
        statusCode: error?.statusCode,
      });

      if (
        isRetryableNetworkError(error) &&
        attempt < maxRetries
      ) {
        const delay = 1000 * 2 ** (attempt - 1);

        console.log(
          `[Deepgram] Network error ${networkCode}. Retrying in ${delay}ms...`
        );

        await sleep(delay);
        continue;
      }

      if (isRetryableNetworkError(error)) {
        throw new DeepgramServiceError(
          `Unable to connect to Deepgram after ${maxRetries} attempts (${networkCode}).`,
          504,
          error
        );
      }

      if (error?.statusCode === 401) {
        throw new DeepgramServiceError(
          'Deepgram authentication failed.',
          502,
          error
        );
      }

      if (error?.statusCode === 429) {
        throw new DeepgramServiceError(
          'Deepgram rate limit exceeded.',
          503,
          error
        );
      }

      throw new DeepgramServiceError(
        'Deepgram transcription failed.',
        error?.statusCode || 502,
        error
      );
    }
  }

  throw new DeepgramServiceError(
    'Deepgram transcription failed.',
    502
  );
}