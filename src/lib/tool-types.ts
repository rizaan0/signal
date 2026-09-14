import type { z } from "zod";

export type ToolContext = {
  userId: string;
  runId: string;
};

export type ToolDef<T> = {
  name: string;
  description: string;
  schema: Record<string, unknown>;
  input: z.ZodType<T>;
  requiresApproval: boolean;
  execute: (ctx: ToolContext, args: T) => Promise<string>;
};
