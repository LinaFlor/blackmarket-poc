import type { AxiosError } from 'axios';

type ErrorBody = {
  error?: unknown;
  errors?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isAxiosErrorLike(error: unknown): error is AxiosError<unknown> {
  return isRecord(error) && error['isAxiosError'] === true;
}

function isStringArray(value: unknown): value is Array<string> {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

function isRecordOfStringArrays(
  value: unknown,
): value is Record<string, Array<string>> {
  if (!isRecord(value)) {
    return false;
  }
  return Object.values(value).every(isStringArray);
}

function coerceBody(data: unknown): ErrorBody | null {
  if (!isRecord(data)) {
    return null;
  }
  return data;
}

function extractMessageFromBody(body: ErrorBody): string | null {
  if (typeof body.error === 'string' && body.error.length) {
    return body.error;
  }

  if (isStringArray(body.errors) && body.errors.length) {
    return body.errors.join(', ');
  }

  if (isRecordOfStringArrays(body.errors)) {
    const messages = Object.values(body.errors).flat().filter(Boolean);
    if (messages.length) {
      return messages.join(', ');
    }
  }

  return null;
}

export function getAxiosErrorMessage(
  error: unknown,
  fallbackMessage: string,
): string {
  if (isAxiosErrorLike(error)) {
    const body = coerceBody(error.response?.data);
    if (body) {
      const message = extractMessageFromBody(body);
      if (message) {
        return message;
      }
    }
    if (typeof error.message === 'string' && error.message.length) {
      return error.message;
    }
  }

  return error instanceof Error ? error.message : fallbackMessage;
}
