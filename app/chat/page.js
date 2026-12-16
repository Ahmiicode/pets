import "../styles/chat.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import ChatClient from "@/components/ChatClient";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { isObjectId } from "@/lib/format";
import Pet from "@/models/Pet";

export const metadata = { title: "AI chat — PawPoint" };

export default async function ChatPage({ searchParams }) {
  const s = await getSession();
  let pets = [];
  if (s) {
    await connectDB();
    const docs = await Pet.find({ ownerId: s.id }).sort({ createdAt: 1 }).lean();
    pets = docs.map((p) => ({ id: String(p._id), name: p.name, species: p.species }));
  }
  const want = (await searchParams).pet;
  const initialPetId = isObjectId(want) && pets.some((p) => p.id === want) ? want : pets.length === 1 ? pets[0].id : "";
  return (
    <div className="pg-chat chat-full">
      <SiteHeader variant="logo" />
      <div className="wrap back-row"><BackButton fallback="/" /></div>
      <div className="chat-page"><ChatClient pets={pets} initialPetId={initialPetId} /></div>
    </div>
  );
}
