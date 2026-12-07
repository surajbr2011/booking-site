import { rooms } from "@/lib/rooms";
import RoomDetail from "@/components/room/RoomDetail";

export const dynamicParams = false;

export function generateStaticParams() {
  return rooms.map((r) => ({ id: String(r.id) }));
}

export function generateMetadata({ params }) {
  const room = rooms.find((r) => String(r.id) === params.id);
  return room ? { title: room.title, description: room.desc } : {};
}

export default function RoomPage({ params }) {
  return <RoomDetail id={params.id} />;
}
