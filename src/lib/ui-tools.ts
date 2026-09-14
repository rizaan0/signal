import "server-only";
import { z } from "zod";
import type { ToolContext, ToolDef } from "@/lib/tool-types";

const COMPONENTS = ["email_list", "email_card", "event_list"] as const;

const render_ui: ToolDef<{
  component: (typeof COMPONENTS)[number];
  data: unknown;
}> = {
  name: "render_ui",
  description:
    "Show fetched data as a card in chat. Call this after Gmail or Calendar reads, before your text reply. component must be email_list, email_card, or event_list. Pass only the items the user asked for.",
  schema: {
    type: "object",
    properties: {
      component: {
        type: "string",
        enum: COMPONENTS,
        description: "email_list, email_card, or event_list",
      },
      data: {
        type: "object",
        description:
          "Payload to render. For email_list use { messages: [...] }. For email_card use one email object. For event_list use { events: [...] }.",
      },
    },
    required: ["component", "data"],
  },
  input: z.object({
    component: z.enum(COMPONENTS),
    data: z.unknown(),
  }),
  requiresApproval: false,
  async execute(_ctx, args) {
    return JSON.stringify({ component: args.component, data: args.data ?? null });
  },
};

const TOOLS: Record<string, ToolDef<unknown>> = {
  render_ui: render_ui as ToolDef<unknown>,
};

export function listToolDescriptors(): {
  name: string;
  description: string;
  schema: unknown;
}[] {
  return Object.values(TOOLS).map((t) => ({
    name: t.name,
    description: t.description,
    schema: t.schema,
  }));
}

export function toolRequiresApproval(name: string): boolean {
  return TOOLS[name]?.requiresApproval ?? false;
}

export function isAllowedTool(name: string): boolean {
  return name in TOOLS;
}

export async function executeTool(
  name: string,
  ctx: ToolContext,
  args: unknown,
): Promise<string> {
  const tool = TOOLS[name];
  if (!tool) throw new Error(`Unknown tool: ${name}`);
  const parsed = tool.input.parse(args);
  return tool.execute(ctx, parsed);
}
