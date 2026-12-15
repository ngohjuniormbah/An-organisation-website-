export const getPublicSiteOrigin = (
  requestHost?: string,
  forwardedProtocol?: string
) => {
  const configuredOrigin =
    process.env.SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL;

  if (configuredOrigin) {
    const url = new URL(
      configuredOrigin.includes('://') ? configuredOrigin : `https://${configuredOrigin}`
    );
    if (
      (url.protocol !== 'https:' && url.protocol !== 'http:') ||
      url.username ||
      url.password ||
      url.pathname !== '/' ||
      url.search ||
      url.hash
    ) {
      throw new Error('SITE_URL must be an HTTP or HTTPS site origin without a path.');
    }
    return url.origin;
  }

  const validHost =
    /^(?=.{1,253}(?::\d{1,5})?$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?))*(?::\d{1,5})?$/i;
  if (!requestHost || !validHost.test(requestHost)) {
    throw new Error('A valid public site host is required.');
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('Set SITE_URL to the public site origin in production.');
  }

  const protocol =
    forwardedProtocol === 'https' || process.env.NODE_ENV === 'production'
      ? 'https'
      : 'http';
  return `${protocol}://${requestHost}`;
};
