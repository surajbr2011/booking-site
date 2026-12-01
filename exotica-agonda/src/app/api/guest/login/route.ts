import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { withErrorHandler } from '@/lib/api-error';
import { loginRateLimit, getClientIP } from '@/lib/rate-limit';
import {
    getGuestsCollection,
    normalizeEmail,
    setGuestSessionCookie,
    toPublicGuest,
} from '@/lib/guest-auth';

/**
 * POST /api/guest/login
 * Signs a guest (client) in with email + password.
 */
export const POST = withErrorHandler(async (request: Request) => {
    const rl = loginRateLimit(`guest-login:${getClientIP(request)}`);
    if (!rl.success) {
        return NextResponse.json(
            { error: 'Too many sign-in attempts. Please try again in a few minutes.' },
            { status: 429 }
        );
    }

    const body = await request.json().catch(() => ({}));
    const email = normalizeEmail(body?.email);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
        return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const guests = await getGuestsCollection();
    const doc = await guests.findOne({ email });

    // Same message whether the email or the password is wrong.
    const valid = doc ? await bcrypt.compare(password, doc.passwordHash) : false;
    if (!doc || !valid) {
        return NextResponse.json({ error: 'Incorrect email or password' }, { status: 401 });
    }

    await guests.updateOne({ _id: doc._id }, { $set: { lastLogin: new Date() } });

    const guest = toPublicGuest(doc);
    const response = NextResponse.json({ message: 'Signed in', user: guest });
    await setGuestSessionCookie(response, { id: guest.id, email: guest.email, fullName: guest.fullName });
    return response;
});
