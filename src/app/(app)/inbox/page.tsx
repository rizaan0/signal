import { MailList } from "@/components/mail-list";

export default function InboxPage() {
  return (
    <section className="workspace-page">
      <h1 className="workspace-title mb-6">Inbox</h1>
      <MailList />
    </section>
  );
}
