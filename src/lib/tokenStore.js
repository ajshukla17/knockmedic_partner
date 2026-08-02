/**
 * In-memory token store.
 *
 * SECURITY: backend access/refresh tokens live ONLY in this module's closure
 * (plain JS variables) — never localStorage/sessionStorage, which are
 * XSS-readable. On a full page reload these are lost, and that's fine: the
 * Firebase SDK restores the signed-in user from its own persistence, and
 * AuthContext re-calls /auth/firebase to mint a fresh pair.
 */
let accessToken = null;
let refreshToken = null;

export const tokenStore = {
  getAccessToken: () => accessToken,
  getRefreshToken: () => refreshToken,
  set: ({ accessToken: a, refreshToken: r }) => {
    if (a !== undefined) accessToken = a;
    if (r !== undefined) refreshToken = r;
  },
  clear: () => {
    accessToken = null;
    refreshToken = null;
  },
};
