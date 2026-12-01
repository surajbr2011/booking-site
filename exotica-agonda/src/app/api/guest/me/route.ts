import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { withErrorHandler } from '@/lib/api-error';
import { getGuestSession, getGuestsCollection, toPublicGuest } from '@/lib/guest-auth';

/** GET /api/guest/me: the signed-in guest's profile. */
export const GET = withErrorHandler(async (request: Request) => {
    const session = await getGuestSession(request);
    if (!session || !ObjectId.isValid(session.id)) {
        return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
    }

    const guests = await getGuestsCollection();
    const doc = await guests.findOne({ _id: new ObjectId(session.id) });
    if (!doc) {
        return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
    }

    return NextResponse.json({ user: toPublicGuest(doc) });
});
