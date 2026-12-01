import { NextResponse } from 'next/server';
import { encode, decode } from 'next-auth/jwt';
import { getDb } from '@/lib/mongodb';

/**
 * Guest (client) authentication.
 *
 * Guests get their own cookie, separate from the admin session cookie, and
 * their token carries role "guest". The admin gate in proxy.ts only accepts
 * role "admin", so a guest session can never open the admin panel.
 */

export const GUEST_COOKIE = 'exotica-guest-session';
const GUEST_SESSION_SECONDS = 7 * 24 * 60 * 60; // 7 days

export interface GuestSession {
    id: string;
    email: string;
    fullName: string;
}

function getSecret(): string {
    const secret = process.env.NEXTAUTH_SECRET;
    if (!secret) {
        throw Object.assign(new Error('Server is missing NEXTAUTH_SECRET'), { statusCode: 500 });
    }
    return secret;
}

export function normalizeEmail(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const email = value.trim().toLowerCase();
    if (email.length > 254) return null;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return null;
    return email;
}

let indexesReady = false;

/** The `guests` collection, with a unique index on email. */
export async function getGuestsCollection() {
    const db = await getDb();
    const col = db.collection('guests');
    if (!indexesReady) {
        await col.createIndex({ email: 1 }, { unique: true });
        indexesReady = true;
    }
    return col;
}

/** Public fields only. Never return passwordHash. */
export function toPublicGuest(doc: any) {
    return {
        id: doc._id.toString(),
        fullName: doc.fullName,
        email: doc.email,
        phone: doc.phone || '',
        createdAt: doc.createdAt,
    };
}

export async function setGuestSessionCookie(response: NextResponse, guest: GuestSession) {
    const token = await encode({
        token: {
            sub: guest.id,
            id: guest.id,
            email: guest.email,
            name: guest.fullName,
            role: 'guest',
        },
        secret: getSecret(),
        maxAge: GUEST_SESSION_SECONDS,
    });

    response.cookies.set(GUEST_COOKIE, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: GUEST_SESSION_SECONDS,
        secure: process.env.NODE_ENV === 'production',
    });
}

export function clearGuestSessionCookie(response: NextResponse) {
    response.cookies.set(GUEST_COOKIE, '', {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 0,
        secure: process.env.NODE_ENV === 'production',
    });
}

function readCookie(request: Request, name: string): string | null {
    const header = request.headers.get('cookie');
    if (!header) return null;
    for (const part of header.split(';')) {
        const idx = part.indexOf('=');
        if (idx === -1) continue;
        if (part.slice(0, idx).trim() === name) {
            return decodeURIComponent(part.slice(idx + 1).trim());
        }
    }
    return null;
}

/** Returns the signed-in guest, or null if there is no valid guest session. */
export async function getGuestSession(request: Request): Promise<GuestSession | null> {
    const raw = readCookie(request, GUEST_COOKIE);
    if (!raw) return null;
    try {
        const token: any = await decode({ token: raw, secret: getSecret() });
        if (!token || token.role !== 'guest' || !token.id || !token.email) return null;
        return { id: String(token.id), email: String(token.email), fullName: String(token.name || '') };
    } catch {
        return null;
    }
}
