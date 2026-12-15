import type { ApiRequest, ApiResponse } from '../../src/server/apiTypes';
import { serializeAdminSessionCookie } from '../../src/server/adminAuth';

export default function logoutHandler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ message: 'Method not allowed.' });
    return;
  }

  const secure = process.env.NODE_ENV === 'production';
  res.setHeader(
    'Set-Cookie',
    serializeAdminSessionCookie('', 0, secure)
  );
  res.status(204).end();
}
