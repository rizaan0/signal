import { auth } from "@/auth";
import { listConversations } from "@/lib/app-data";
import { ConversationList } from "@/components/conversation-list";

export default async function ConversationsPage() {
  const session = await auth();
  const conversations = session?.user?.id
    ? await listConversations(session.user.id, 100)
    : [];

  return (
    <section className="workspace-page">
      <h1 className="workspace-title mb-6">Conversations</h1>
      <ConversationList initial={conversations} />
    </section>
  );
}
