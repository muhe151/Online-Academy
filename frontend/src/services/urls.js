
const localApiUrl = 'http://localhost:5000/api';

export const API_URL = (import.meta.env.VITE_API_URL || localApiUrl).replace(/\/$/, '');
export const API_ORIGIN = new URL(API_URL).origin;
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_ORIGIN;

export function apiAssetUrl(value) {
  if (!value) return '';

  // Cloudinary and other absolute image URLs must be used directly.
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Support old local backend uploads.
  if (value.startsWith('/api/') || value.startsWith('/uploads/')) {
    return `${API_ORIGIN}${value}`;
  }

  return value;
}
