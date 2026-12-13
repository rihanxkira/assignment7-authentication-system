const TOKEN_ISSUER = 'taskflow-assignment7-demo';
const DEMO_SIGNING_KEY = 'taskflow-assignment7-browser-only-demo-key';
const SESSION_DURATION_SECONDS = 60 * 60 * 24;
const REMEMBERED_SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

function encodeBase64Url(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function decodeBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function createSimulatedSignature(value) {
  let hash = 2166136261;
  const input = `${value}.${DEMO_SIGNING_KEY}`;

  for (let index = 0; index < input.length; index += 1) {
    hash = Math.imul(hash ^ input.charCodeAt(index), 16777619);
  }

  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function createAuthToken(username, remember) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresIn = remember
    ? REMEMBERED_SESSION_DURATION_SECONDS
    : SESSION_DURATION_SECONDS;
  const header = encodeBase64Url(JSON.stringify({ alg: 'SIM', typ: 'JWT' }));
  const payload = encodeBase64Url(
    JSON.stringify({
      iss: TOKEN_ISSUER,
      sub: username,
      username,
      remember,
      iat: issuedAt,
      exp: issuedAt + expiresIn,
    })
  );
  const unsignedToken = `${header}.${payload}`;

  return `${unsignedToken}.${createSimulatedSignature(unsignedToken)}`;
}

export function validateAuthToken(token) {
  if (typeof token !== 'string') return null;

  try {
    const [encodedHeader, encodedPayload, signature, extraSegment] = token.split('.');
    if (!encodedHeader || !encodedPayload || !signature || extraSegment !== undefined) {
      return null;
    }

    const unsignedToken = `${encodedHeader}.${encodedPayload}`;
    if (signature !== createSimulatedSignature(unsignedToken)) return null;

    const header = JSON.parse(decodeBase64Url(encodedHeader));
    const payload = JSON.parse(decodeBase64Url(encodedPayload));
    const now = Math.floor(Date.now() / 1000);

    if (
      header.typ !== 'JWT' ||
      header.alg !== 'SIM' ||
      payload.iss !== TOKEN_ISSUER ||
      typeof payload.username !== 'string' ||
      !payload.username.trim() ||
      payload.sub !== payload.username ||
      typeof payload.remember !== 'boolean' ||
      !Number.isInteger(payload.iat) ||
      !Number.isInteger(payload.exp) ||
      payload.iat > now ||
      payload.exp <= now
    ) {
      return null;
    }

    return {
      username: payload.username,
      name: payload.username,
      remember: payload.remember,
      expiresAt: payload.exp * 1000,
    };
  } catch {
    return null;
  }
}
