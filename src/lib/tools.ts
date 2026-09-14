import "server-only";
import * as gmail from "@/lib/gmail-tools";
import * as calendar from "@/lib/calendar-tools";
import * as ui from "@/lib/ui-tools";
import type { ToolContext } from "@/lib/tool-types";

export type { ToolContext };

const registries = [gmail, calendar, ui];

export function listToolDescriptors(): {
  name: string;
  description: string;
  schema: unknown;
}[] {
  return registries.flatMap((r) => r.listToolDescriptors());
}

export function isAllowedTool(name: string): boolean {
  return registries.some((r) => r.isAllowedTool(name));
}

export function toolRequiresApproval(name: string): boolean {
  for (const r of registries) {
    if (r.isAllowedTool(name)) return r.toolRequiresApproval(name);
  }
  return false;
}

export async function executeTool(
  name: string,
  ctx: ToolContext,
  args: unknown,
): Promise<string> {
  for (const r of registries) {
    if (r.isAllowedTool(name)) return r.executeTool(name, ctx, args);
  }
  throw new Error(`Unknown tool: ${name}`);
}
