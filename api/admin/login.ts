import type { ApiRequest, ApiResponse } from '../../src/server/apiTypes';
import {
  ADMIN_SESSION_DURATION_SECONDS,
  createAdminSessionToken,
  getAdminAuthConfig,
  serializeAdminSessionCookie,
  verifyAdminPassword
} from '../../src/server/adminAuth';

export default function loginHandler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ message: 'Method not allowed.' });
    return;
  }

  const config = getAdminAuthConfig();
  if (!config) {
    res.status(503).json({ message: 'Admin authentication is not configured.' });
    return;
  }

  const body = req.body;
  const password =
    typeof body === 'object' && body !== null && 'password' in body
      ? body.password
      : undefined;
  if (typeof password !== 'string' || password.length > 1024) {
    res.status(400).json({ message: 'A password of at most 1,024 characters is required.' });
    return;
  }

  if (!verifyAdminPassword(password, config.password)) {
    res.status(401).json({ message: 'Invalid credentials.' });
    return;
  }

  const secure = process.env.NODE_ENV === 'production';
  const token = createAdminSessionToken(config.secret);
  res.setHeader(
    'Set-Cookie',
    serializeAdminSessionCookie(token, ADMIN_SESSION_DURATION_SECONDS, secure)
  );
  res.status(200).json({ authenticated: true });
}
