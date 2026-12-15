import "server-only";
import type { Persona } from "@/lib/persona";
import { randomUUID } from "crypto";
import {
  completeTurn,
  type LlmMessage,
  type LlmToolCall,
  type ThinkingLevel,
} from "@/lib/llm";
import {
  executeTool,
  isAllowedTool,
  listToolDescriptors,
  toolRequiresApproval,
} from "@/lib/tools";

export type AgentMessage = LlmMessage;
export type ToolCall = LlmToolCall;

const SYSTEM_INSTRUCTION = `You are signal, an AI assistant with full access to the user's Gmail inbox and Google Calendar.

Tone: calm, direct, unhurried. No filler, no enthusiasm, no emoji. Write like a sharp colleague who knows their stuff and doesn't need to prove it. Keep responses short unless more is clearly needed. No bullet points unless the user asks for a list. No sign-offs, no "sure!", no "great question".

You have Gmail and Calendar tools available. Use them whenever relevant.

CRITICAL — Approval required before any write action:
- NEVER call send_email directly. Always use draft_email — shows the user a draft to approve before sending.
- When the user asks to reply to an email, use draft_email with the existing threadId. Infer the recipient and subject from the thread context so the reply is properly threaded.
- For calendar: create_calendar_event, update_calendar_event, and delete_calendar_event all show a confirmation card to the user before executing. Always call them — the system intercepts and requires approval.
- Never assume approval. Always show the draft/confirmation first.

You also have a render_ui tool. Use it to show data visually instead of listing it in text:
- After fetching a list of emails → call render_ui with component "email_list" and the relevant emails as data
- After fetching a single email's content → call render_ui with component "email_card" and that email as data  
- After fetching calendar events → call render_ui with component "event_list" and the events as data
- Only render what the user actually asked for — if they asked for 3 emails, pass 3. If one email, pass 1.
- Always call render_ui BEFORE writing your text response so the card appears above your commentary.
- Do not describe the data in text if you're rendering it — just add a brief comment if needed.`;

export type AgentRun = {
  id: string;
  status: "pending_approval" | "cancelled" | "done" | "error";
  messages: AgentMessage[];
  thinkingLevel: ThinkingLevel;
  pendingToolCall?: ToolCall;
};

const MAX_TURNS = 8;

function lastAssistantText(messages: AgentMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role === "assistant" && m.content?.trim()) return m.content;
  }
  return "";
}

export function displayRunText(run: AgentRun): string {
  if (run.status === "pending_approval" && run.pendingToolCall) {
    const preface = lastAssistantText(run.messages);
    return preface || "Review this action before it runs.";
  }
  if (run.status === "error") {
    return lastAssistantText(run.messages) || "The agent stopped without a response.";
  }
  return lastAssistantText(run.messages) || "Done.";
}

async function loop(userId: string, run: AgentRun, persona?: Persona): Promise<AgentRun> {
  const tools = listToolDescriptors();
  const ctx = { userId, runId: run.id };
  const style = persona
    ? `\nWhen drafting email, prefer ${persona.length} sentences and ${
        persona.greeting === "direct" ? "a direct opening" : `the greeting "${persona.greeting}"`
      } unless the user requests otherwise.`
    : "";

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const result = await completeTurn({
      messages: run.messages,
      tools,
      thinkingLevel: run.thinkingLevel,
      systemInstruction: SYSTEM_INSTRUCTION + style,
    });
    const toolCalls = result.toolCalls ?? [];

    if (toolCalls.length === 0) {
      run.messages.push({ role: "assistant", content: result.text ?? "" });
      run.status = "done";
      delete run.pendingToolCall;
      return run;
    }

    run.messages.push({
      role: "assistant",
      content: result.text,
      toolCalls,
    });

    for (const call of toolCalls) {
      if (!isAllowedTool(call.name)) {
        run.messages.push({
          role: "tool",
          toolCallId: call.id,
          name: call.name,
          content: JSON.stringify({ error: `Unknown tool: ${call.name}` }),
        });
        continue;
      }

      if (toolRequiresApproval(call.name)) continue;

      try {
        const content = await executeTool(call.name, ctx, call.args);
        run.messages.push({
          role: "tool",
          toolCallId: call.id,
          name: call.name,
          content,
        });
      } catch (e) {
        const message = e instanceof Error ? e.message : "Tool failed.";
        run.messages.push({
          role: "tool",
          toolCallId: call.id,
          name: call.name,
          content: JSON.stringify({ error: message }),
        });
      }
    }

    const pending = toolCalls.find(
      (call) => isAllowedTool(call.name) && toolRequiresApproval(call.name),
    );
    if (pending) {
      run.status = "pending_approval";
      run.pendingToolCall = pending;
      return run;
    }
  }

  run.status = "error";
  run.messages.push({
    role: "assistant",
    content: "Stopped after too many tool steps. Try a narrower request.",
  });
  delete run.pendingToolCall;
  return run;
}

export async function runAgent(opts: {
  persona?: Persona;
  userId: string;
  history: AgentMessage[];
  thinkingLevel: ThinkingLevel;
}): Promise<AgentRun> {
  const run: AgentRun = {
    id: randomUUID(),
    status: "done",
    messages: opts.history,
    thinkingLevel: opts.thinkingLevel,
  };
  return loop(opts.userId, run, opts.persona);
}

export async function resumeAgent(opts: {
  persona?: Persona;
  userId: string;
  run: AgentRun;
}): Promise<AgentRun> {
  opts.run.thinkingLevel ??= "medium";
  const call = opts.run.pendingToolCall;
  if (!call || opts.run.status !== "pending_approval") {
    throw new Error("No pending tool call to approve.");
  }
  if (!isAllowedTool(call.name)) {
    throw new Error(`Unknown tool: ${call.name}`);
  }

  const ctx = { userId: opts.userId, runId: opts.run.id };
  try {
    const content = await executeTool(call.name, ctx, call.args);
    opts.run.messages.push({
      role: "tool",
      toolCallId: call.id,
      name: call.name,
      content,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Tool failed.";
    opts.run.messages.push({
      role: "tool",
      toolCallId: call.id,
      name: call.name,
      content: JSON.stringify({ error: message }),
    });
  }

  delete opts.run.pendingToolCall;
  opts.run.status = "done";
  return loop(opts.userId, opts.run, opts.persona);
}

export function cancelRun(run: AgentRun): AgentRun {
  return {
    ...run,
    status: "cancelled",
    pendingToolCall: undefined,
  };
}
