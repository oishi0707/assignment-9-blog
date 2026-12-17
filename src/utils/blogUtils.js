export const MAX_WORDS = 1000;

export function countWords(text = '') {
  const trimmedText = text.trim();
  return trimmedText ? trimmedText.split(/\s+/).length : 0;
}

export function splitLinesIntoUrls(text = '') {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function isValidWebUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatDate(dateValue) {
  if (!dateValue) return 'Date unavailable';

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getErrorMessage(error, fallbackMessage) {
  if (error?.code === 'ECONNABORTED') {
    return 'The request took too long. Please check your connection and try again.';
  }

  if (error?.response?.status === 404) {
    return 'The requested blog could not be found. Refresh the page and try again.';
  }

  if (error?.response?.status >= 500) {
    return 'The server encountered a problem. Please try again in a moment.';
  }

  if (error?.request && !error?.response) {
    return 'Could not connect to JSON Server. Make sure the backend is running in Terminal on port 3001.';
  }

  return error?.response?.data?.message || error?.message || fallbackMessage;
}
