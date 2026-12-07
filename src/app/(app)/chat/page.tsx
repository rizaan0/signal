import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { listConnectedGmail } from "@/lib/gmail";
import { getAppUser, timeGreeting } from "@/lib/app-data";
import { ChatInterface } from "./chat-interface";
import type { ChatState } from "./actions";

export default async function ChatPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const accounts = await listConnectedGmail(userId);
  if (accounts.length === 0) {
    redirect("/onboarding");
  }

  const user = await getAppUser(userId, session.user);
  const initialState: ChatState = { conversationId: "", messages: [] };
  return (
    <ChatInterface
      initialState={initialState}
      firstName={user.name.split(/\s+/)[0]}
      model={process.env.LLM_MODEL || "Gemini"}
      greeting={timeGreeting()}
    />
  );
}
