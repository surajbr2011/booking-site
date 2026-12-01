import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDb } from '@/lib/mongodb';
import { withErrorHandler } from '@/lib/api-error';
import { getGuestSession } from '@/lib/guest-auth';

function escapeRegex(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/guest/bookings
 * Bookings made with the signed-in guest's email address, newest first.
 */
export const GET = withErrorHandler(async (request: Request) => {
    const session = await getGuestSession(request);
    if (!session) {
        return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
    }

    const db = await getDb();
    const bookings = await db
        .collection('bookings')
        .find(
            { guestEmail: { $regex: `^${escapeRegex(session.email)}$`, $options: 'i' } },
            {
                projection: {
                    bookingReference: 1,
                    roomId: 1,
                    checkInDate: 1,
                    checkOutDate: 1,
                    numberOfGuests: 1,
                    totalAmount: 1,
                    paymentStatus: 1,
                    bookingStatus: 1,
                    createdAt: 1,
                },
            }
        )
        .sort({ createdAt: -1 })
        .limit(100)
        .toArray();

    // Attach room names
    const roomIds = Array.from(new Set(bookings.map((b: any) => String(b.roomId))))
        .filter((id) => ObjectId.isValid(id))
        .map((id) => new ObjectId(id));
    const rooms = roomIds.length
        ? await db
              .collection('rooms')
              .find({ _id: { $in: roomIds } }, { projection: { roomName: 1, images: 1 } })
              .toArray()
        : [];
    const roomById = new Map(rooms.map((r: any) => [r._id.toString(), r]));

    const data = bookings.map((b: any) => {
        const room: any = roomById.get(String(b.roomId));
        return {
            id: b._id.toString(),
            bookingReference: b.bookingReference,
            roomName: room?.roomName || 'Room',
            roomImage: room?.images?.[0] || null,
            checkInDate: b.checkInDate,
            checkOutDate: b.checkOutDate,
            numberOfGuests: b.numberOfGuests,
            totalAmount: Number(b.totalAmount) || 0,
            paymentStatus: b.paymentStatus,
            bookingStatus: b.bookingStatus,
            createdAt: b.createdAt,
        };
    });

    return NextResponse.json({ data });
});
