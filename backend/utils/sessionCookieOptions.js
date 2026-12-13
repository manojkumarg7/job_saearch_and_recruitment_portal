const isProduction = process.env.NODE_ENV === 'production'

// Render frontend and API services commonly use separate origins. Cross-origin
// credentialed requests need SameSite=None and Secure in production.
export const sessionCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
})

export const clearSessionCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
})
