import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.NEXTAUTH_SECRET;

if (!JWT_SECRET) {
  throw new Error('NEXTAUTH_SECRET environment variable is required');
}

// تولید JWT token
export function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

// تایید JWT token
export function verifyToken(token) {
  try {
    const result = jwt.verify(token, JWT_SECRET);
    return result;
  } catch (error) {
    return null;
  }
}

// دریافت کاربر فعلی از کوکی (server component)
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth-token')?.value;
    
    if (!token) {
      return null;
    }

    const decoded = verifyToken(token);
    return decoded;
  } catch (error) {
    return null;
  }
}

// تنظیم کوکی احراز هویت
export function setAuthCookie(response, token) {
  response.cookies.set('auth-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/'
  });
  return response;
}

// حذف کوکی احراز هویت
export function clearAuthCookie(response) {
  response.cookies.set('auth-token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/'
  });
  return response;
}

// برای سازگاری با کد موجود
export async function getSession() {
  const user = await getCurrentUser();
  return user ? { user } : null;
}
