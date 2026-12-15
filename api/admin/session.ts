import type { ApiRequest, ApiResponse } from '../../src/server/apiTypes';
import {
  getAdminAuthConfig,
  getAdminSessionToken,
  isAdminSessionTokenValid
} from '../../src/server/adminAuth';

export default function sessionHandler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ message: 'Method not allowed.' });
    return;
  }

  const config = getAdminAuthConfig();
  if (!config) {
    res.status(503).json({ message: 'Admin authentication is not configured.' });
    return;
  }

  const token = getAdminSessionToken(req.headers.cookie);
  if (!isAdminSessionTokenValid(token, config.secret)) {
    res.status(401).json({ authenticated: false });
    return;
  }
  res.status(200).json({ authenticated: true });
}
