import { connectDB } from "./db.js";
import { clean } from "./api.js";
import { isObjectId } from "./format.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import Pet from "../models/Pet.js";
import VetProfile from "../models/VetProfile.js";
import ShopProfile from "../models/ShopProfile.js";

export const MAX_TEXT = 1000;
const SEND_LIMIT = 30; // messages per minute per person

const firstName = (n) => (n || "").split(" ")[0] || "Someone";

/**
 * Who a chat about this subject goes to, and whether it's allowed. Pending / rejected vets and shops, and pets that
 * aren't approved listings, can't be messaged — they must look like they don't exist.
 * Returns { recipientId } or { error, status }.
 */
export async function resolveTarget(contextType, contextRef, sender) {
  if (!isObjectId(contextRef)) return { error: "Invalid request.", status: 400 };
  await connectDB();
  let recipientId;
  if (contextType === "vet" || contextType === "shop") {
    const Model = contextType === "vet" ? VetProfile : ShopProfile;
    const p = await Model.findOne({ _id: contextRef, verified: true }).select("user").lean();
    if (!p) return { error: "That profile isn't available.", status: 404 };
    recipientId = String(p.user);
  } else if (contextType === "pet_match") {
    if (sender.role !== "pet_owner") return { error: "Only pet owner accounts can message about a pet listing.", status: 403 };
    const p = await Pet.findOne({ _id: contextRef, listedForMatch: true, approvalStatus: "approved" }).select("ownerId").lean();
    if (!p) return { error: "That listing isn't available.", status: 404 };
    recipientId = String(p.ownerId);
  } else return { error: "Invalid request.", status: 400 };
  if (recipientId === sender.id) return { error: "You can't message yourself.", status: 400 };
  return { recipientId };
}

export const cleanText = (t) => clean(typeof t === "string" ? t.replace(/\r\n/g, "\n") : "", MAX_TEXT);

/** Adds a message and updates the conversation preview + the other person's unread count. */
export async function addMessage(conv, senderId, text) {
  const other = conv.participants.map(String).find((p) => p !== String(senderId));
  const msg = await Message.create({ conversation: conv._id, sender: senderId, text });
  await Conversation.updateOne(
    { _id: conv._id },
    { $set: { lastMessage: text.replace(/\s+/g, " ").slice(0, 120), lastMessageAt: msg.createdAt, [`unreadCount.${senderId}`]: 0 }, $inc: { [`unreadCount.${other}`]: 1 } }
  );
  return msg;
}

/** True if this person has sent too many messages in the last minute. */
export async function rateLimited(userId) {
  return (await Message.countDocuments({ sender: userId, createdAt: { $gt: new Date(Date.now() - 60_000) } })) >= SEND_LIMIT;
}

export async function startOrGet({ contextType, contextRef, senderId, recipientId }) {
  const pairKey = [String(senderId), String(recipientId)].sort().join(":") + `:${contextType}:${contextRef}`;
  return Conversation.findOneAndUpdate(
    { pairKey },
    { $setOnInsert: { participants: [senderId, recipientId], contextType, contextRef, pairKey } },
    { upsert: true, new: true }
  );
}

/** Loads a conversation only if the viewer is one of its two participants. */
export async function myConversation(id, userId) {
  if (!isObjectId(id)) return null;
  await connectDB();
  return Conversation.findOne({ _id: id, participants: userId });
}

/** Resolves the subject of each conversation (pet / vet profile / shop profile) with a name, photo and link. */
async function contexts(convs) {
  const ids = (type) => [...new Set(convs.filter((c) => c.contextType === type).map((c) => String(c.contextRef)))];
  const [pets, vets, shops] = await Promise.all([
    Pet.find({ _id: { $in: ids("pet_match") } }).select("name photoUrl listedForMatch approvalStatus").lean(),
    VetProfile.find({ _id: { $in: ids("vet") } }).select("clinicName photoUrl verified").lean(),
    ShopProfile.find({ _id: { $in: ids("shop") } }).select("shopName photoUrl verified").lean(),
  ]);
  const m = new Map();
  for (const p of pets) m.set(String(p._id), { name: p.name, photoUrl: p.photoUrl, href: p.listedForMatch && p.approvalStatus === "approved" ? `/match/${p._id}` : null });
  for (const p of vets) m.set(String(p._id), { name: p.clinicName, photoUrl: p.photoUrl, href: p.verified ? `/vets/${p._id}` : null });
  for (const p of shops) m.set(String(p._id), { name: p.shopName, photoUrl: p.photoUrl, href: p.verified ? `/shops/${p._id}` : null });
  return m;
}

async function people(convs, viewerId) {
  const ids = [...new Set(convs.flatMap((c) => c.participants.map(String)).filter((p) => p !== String(viewerId)))];
  const users = await User.find({ _id: { $in: ids } }).select("name").lean(); // name only — never email
  return new Map(users.map((u) => [String(u._id), firstName(u.name)]));
}

function shape(c, viewerId, ctx, who) {
  const otherId = c.participants.map(String).find((p) => p !== String(viewerId));
  const k = ctx.get(String(c.contextRef));
  return {
    id: String(c._id),
    contextType: c.contextType,
    context: k ? { name: k.name, photoUrl: k.photoUrl, href: k.href } : { name: "No longer available", photoUrl: "", href: null },
    other: who.get(otherId) || "Someone",
    lastMessage: c.lastMessage,
    lastMessageAt: c.lastMessageAt,
    unread: (c.unreadCount instanceof Map ? c.unreadCount.get(String(viewerId)) : c.unreadCount?.[String(viewerId)]) || 0,
  };
}

export async function listConversations(viewerId) {
  await connectDB();
  const convs = await Conversation.find({ participants: viewerId, lastMessage: { $ne: "" } }).sort({ lastMessageAt: -1 }).limit(100);
  const [ctx, who] = await Promise.all([contexts(convs), people(convs, viewerId)]);
  return convs.map((c) => shape(c, viewerId, ctx, who));
}

export async function getConversation(conv, viewerId) {
  const [ctx, who] = await Promise.all([contexts([conv]), people([conv], viewerId)]);
  return shape(conv, viewerId, ctx, who);
}

export async function unreadTotal(viewerId) {
  await connectDB();
  const convs = await Conversation.find({ participants: viewerId }).select("unreadCount").lean();
  return convs.reduce((n, c) => n + (Number(c.unreadCount?.[String(viewerId)]) || 0), 0);
}

/** Messages of a conversation (oldest first). `after` returns only newer ones, for polling. Also marks it read for the viewer. */
export async function getMessages(conv, viewerId, after) {
  const f = { conversation: conv._id };
  const t = after ? new Date(after) : null;
  if (t && !Number.isNaN(+t)) f.createdAt = { $gt: t };
  const rows = await Message.find(f).sort({ createdAt: -1 }).limit(150).lean();
  rows.reverse();
  if ((conv.unreadCount?.get?.(String(viewerId)) || 0) > 0) {
    await Conversation.updateOne({ _id: conv._id }, { $set: { [`unreadCount.${viewerId}`]: 0 } });
  }
  return rows.map((m) => ({ id: String(m._id), mine: String(m.sender) === String(viewerId), text: m.text, at: m.createdAt }));
}
