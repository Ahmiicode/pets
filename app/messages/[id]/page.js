import Link from "next/link";
import { notFound } from "next/navigation";
import "../../styles/messages.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import Img from "@/components/Img";
import Thread from "@/components/messages/Thread";
import TypeIcon, { TYPE_LABEL } from "@/components/messages/TypeIcon";
import { requireUser } from "@/lib/auth";
import { myConversation, getMessages, getConversation } from "@/lib/messaging";

export const metadata = { title: "Conversation — PawPoint" };
export const dynamic = "force-dynamic";

export default async function ThreadPage({ params }) {
  const user = await requireUser();
  const conv = await myConversation((await params).id, user.id); // null unless you're one of the two people in it
  if (!conv) notFound();
  const [meta, messages] = await Promise.all([getConversation(conv, user.id), getMessages(conv, user.id)]);
  const c = meta.context;
  const subject = (
    <>
      <div className="ms-av sm">{c.photoUrl ? <Img src={c.photoUrl} alt="" /> : <span>{c.name[0]}</span>}</div>
      <div><b>{c.name}</b><span>{TYPE_LABEL[meta.contextType]} chat with {meta.other}</span></div>
    </>
  );
  return (
    <div className="pg-ms thread-page">
      <SiteHeader />
      <div className="wrap ms-wrap">
        <div className="back-row"><BackButton fallback="/messages" /></div>
        <div className="ms-head">
          <TypeIcon type={meta.contextType} />
          {c.href ? <Link href={c.href} className="ms-about-link" title="View profile">{subject}</Link> : <div className="ms-about-link plain">{subject}</div>}
          {c.href && <Link href={c.href} className="ms-view">View profile</Link>}
        </div>
        <Thread id={String(conv._id)} initial={JSON.parse(JSON.stringify(messages))} />
      </div>
    </div>
  );
}
