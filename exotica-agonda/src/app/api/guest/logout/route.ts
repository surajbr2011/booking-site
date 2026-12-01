import { NextResponse } from 'next/server';
import { clearGuestSessionCookie } from '@/lib/guest-auth';

/** POST /api/guest/logout: ends the guest session. */
export async function POST() {
    const response = NextResponse.json({ message: 'Signed out' });
    clearGuestSessionCookie(response);
    return response;
}
