import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { withErrorHandler } from '@/lib/api-error';
import { loginRateLimit, getClientIP } from '@/lib/rate-limit';
import {
    getGuestsCollection,
    normalizeEmail,
    setGuestSessionCookie,
    toPublicGuest,
} from '@/lib/guest-auth';

const RegisterSchema = z.object({
    fullName: z.string().trim().min(2, 'Please enter your full name').max(100),
    email: z.string().trim().max(254),
    phone: z.string().trim().regex(/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid phone number'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .max(128)
        .regex(/[A-Za-z]/, 'Password must contain a letter')
        .regex(/[0-9]/, 'Password must contain a number'),
});

/**
 * POST /api/guest/register
 * Creates a guest (client) account and signs the guest in.
 */
export const POST = withErrorHandler(async (request: Request) => {
    const rl = loginRateLimit(`guest-register:${getClientIP(request)}`);
    if (!rl.success) {
        return NextResponse.json(
            { error: 'Too many attempts. Please try again in a few minutes.' },
            { status: 429 }
        );
    }

    const parsed = RegisterSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
        const first = parsed.error.issues[0];
        return NextResponse.json({ error: first?.message || 'Invalid details' }, { status: 400 });
    }

    const email = normalizeEmail(parsed.data.email);
    if (!email) {
        return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    const guests = await getGuestsCollection();
    const existing = await guests.findOne({ email });
    if (existing) {
        return NextResponse.json(
            { error: 'An account with this email already exists. Please sign in.' },
            { status: 409 }
        );
    }

    const now = new Date();
    const doc = {
        fullName: parsed.data.fullName,
        email,
        phone: parsed.data.phone,
        passwordHash: await bcrypt.hash(parsed.data.password, 12),
        createdAt: now,
        lastLogin: now,
    };

    let insertedId;
    try {
        ({ insertedId } = await guests.insertOne(doc));
    } catch (err: any) {
        if (err?.code === 11000) {
            return NextResponse.json(
                { error: 'An account with this email already exists. Please sign in.' },
                { status: 409 }
            );
        }
        throw err;
    }

    const guest = toPublicGuest({ ...doc, _id: insertedId });
    const response = NextResponse.json({ message: 'Account created', user: guest }, { status: 201 });
    await setGuestSessionCookie(response, { id: guest.id, email: guest.email, fullName: guest.fullName });
    return response;
});
