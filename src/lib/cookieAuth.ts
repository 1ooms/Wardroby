export const setSharedAuthCookie = (user: { displayName: string | null, email: string | null, photoURL: string | null } | null) => {
  if (typeof window === 'undefined') return;
  const hostname = window.location.hostname;
  
  // Extract base domain for cookie sharing (e.g. localhost or domain.com)
  let domain = hostname;
  if (hostname.includes('localhost')) {
    domain = 'localhost';
  } else {
    // Basic extraction for standard domains, assuming app.domain.com
    const parts = hostname.split('.');
    if (parts.length > 2) {
      domain = `.${parts.slice(-2).join('.')}`;
    } else {
      domain = `.${hostname}`;
    }
  }
  
  if (user) {
    const userData = encodeURIComponent(JSON.stringify({
      displayName: user.displayName,
      email: user.email,
      photoURL: user.photoURL
    }));
    document.cookie = `wardroby_shared_user=${userData}; domain=${domain}; path=/; max-age=2592000; SameSite=Lax`;
  } else {
    document.cookie = `wardroby_shared_user=; domain=${domain}; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  }
};

export const getSharedAuthCookie = () => {
  if (typeof window === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )wardroby_shared_user=([^;]+)'));
  if (match) {
    try {
      return JSON.parse(decodeURIComponent(match[2]));
    } catch (e) {
      return null;
    }
  }
  return null;
};
