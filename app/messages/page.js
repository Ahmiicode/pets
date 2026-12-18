import "../styles/messages.css";
import BackButton from "@/components/BackButton";
import SiteHeader from "@/components/SiteHeader";
import Inbox from "@/components/messages/Inbox";
import { requireUser } from "@/lib/auth";
import { listConversations } from "@/lib/messaging";

export const metadata = { title: "Messages — PawPoint" };
export const dynamic = "force-dynamic";

// One inbox for everyone: pet owners, vets and shops all see the conversations they're part of.
export default async function Messages() {
  const user = await requireUser();
  const initial = JSON.parse(JSON.stringify(await listConversations(user.id)));
  return (
    <div className="pg-ms">
      <SiteHeader />
      <div className="wrap ms-wrap">
        <div className="back-row"><BackButton fallback="/" /></div>
        <h1 className="display">Messages</h1>
        <Inbox initial={initial} />
      </div>
    </div>
  );
}
