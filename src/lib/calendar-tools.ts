import "server-only";
import { z } from "zod";
import { getCalendarClient } from "@/lib/gmail";
import { checkRateLimit, writeAuditLog } from "@/lib/gmail-tools";
import type { ToolContext, ToolDef } from "@/lib/tool-types";

const MAX_EVENTS = 10;

function googleErrorMessage(e: unknown): string {
  const err = e as {
    message?: string;
    response?: { status?: number; data?: { error?: { message?: string; status?: string } } };
  };
  return err.response?.data?.error?.message ?? err.message ?? "";
}

function googleErrorStatus(e: unknown): string {
  const err = e as {
    response?: { data?: { error?: { status?: string } } };
  };
  return err.response?.data?.error?.status ?? "";
}

function rethrowCalendarError(e: unknown): never {
  const message = googleErrorMessage(e);
  const status = googleErrorStatus(e);
  if (
    status === "ACCESS_TOKEN_SCOPE_INSUFFICIENT" ||
    /insufficient.*(authentication )?scope/i.test(message)
  ) {
    throw new Error(
      "Google Calendar permission is missing. Reconnect Gmail in Settings to grant Calendar access.",
    );
  }
  throw e instanceof Error ? e : new Error(message || "Calendar request failed.");
}

function eventTime(value: string): { date: string } | { dateTime: string } {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return { date: value };
  return { dateTime: value };
}

function nextDate(value: string): string {
  const d = new Date(`${value}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

function eventTimes(start: string, end: string): {
  start: { date: string } | { dateTime: string };
  end: { date: string } | { dateTime: string };
} {
  const startTime = eventTime(start);
  let endTime = eventTime(end);
  if ("date" in startTime && "date" in endTime && endTime.date <= startTime.date) {
    endTime = { date: nextDate(startTime.date) };
  }
  return { start: startTime, end: endTime };
}

function serializeEvent(event: {
  id?: string | null;
  summary?: string | null;
  location?: string | null;
  htmlLink?: string | null;
  status?: string | null;
  start?: { date?: string | null; dateTime?: string | null } | null;
  end?: { date?: string | null; dateTime?: string | null } | null;
}) {
  return {
    id: event.id ?? "",
    summary: event.summary ?? "(no title)",
    start: event.start?.dateTime ?? event.start?.date ?? "",
    end: event.end?.dateTime ?? event.end?.date ?? "",
    location: event.location ?? "",
    htmlLink: event.htmlLink ?? "",
    status: event.status ?? "",
  };
}

const list_calendar_events: ToolDef<{
  timeMin?: string;
  timeMax?: string;
  maxResults?: number;
  query?: string;
}> = {
  name: "list_calendar_events",
  description:
    "List events on the user's primary Google Calendar. Then call render_ui with component \"event_list\" and these events as data.",
  schema: {
    type: "object",
    properties: {
      timeMin: {
        type: "string",
        description: "RFC3339 start of the window, e.g. 2026-09-15T00:00:00Z. Defaults to now.",
      },
      timeMax: {
        type: "string",
        description: "RFC3339 end of the window. Defaults to 7 days from timeMin.",
      },
      maxResults: {
        type: "number",
        description: `Number of events to return (max ${MAX_EVENTS})`,
      },
      query: {
        type: "string",
        description: "Optional free-text search across event fields",
      },
    },
  },
  input: z.object({
    timeMin: z.string().min(1).optional(),
    timeMax: z.string().min(1).optional(),
    maxResults: z.number().int().min(1).max(MAX_EVENTS).optional(),
    query: z.string().min(1).optional(),
  }),
  requiresApproval: false,
  async execute(ctx, args) {
    const { client: calendar } = await getCalendarClient(ctx.userId);
    const timeMin = args.timeMin ?? new Date().toISOString();
    const timeMax =
      args.timeMax ??
      new Date(new Date(timeMin).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    try {
      const res = await calendar.events.list({
        calendarId: "primary",
        timeMin,
        timeMax,
        maxResults: Math.min(args.maxResults ?? MAX_EVENTS, MAX_EVENTS),
        singleEvents: true,
        orderBy: "startTime",
        ...(args.query ? { q: args.query } : {}),
      });
      const events = (res.data.items ?? []).map(serializeEvent);
      return JSON.stringify({ count: events.length, events });
    } catch (e) {
      rethrowCalendarError(e);
    }
  },
};

const create_calendar_event: ToolDef<{
  summary: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
  attendees?: string[];
}> = {
  name: "create_calendar_event",
  description:
    "Create an event on the user's primary Google Calendar. Requires user approval before it runs.",
  schema: {
    type: "object",
    properties: {
      summary: { type: "string", description: "Event title" },
      start: {
        type: "string",
        description: "Start as RFC3339 datetime or YYYY-MM-DD for an all-day event",
      },
      end: {
        type: "string",
        description: "End as RFC3339 datetime or YYYY-MM-DD for an all-day event",
      },
      description: { type: "string" },
      location: { type: "string" },
      attendees: {
        type: "array",
        items: { type: "string" },
        description: "Optional attendee email addresses",
      },
    },
    required: ["summary", "start", "end"],
  },
  input: z.object({
    summary: z.string().min(1),
    start: z.string().min(1),
    end: z.string().min(1),
    description: z.string().optional(),
    location: z.string().optional(),
    attendees: z.array(z.string().min(1)).max(20).optional(),
  }),
  requiresApproval: true,
  async execute(ctx, args) {
    await checkRateLimit(ctx.userId);
    const { client: calendar, account } = await getCalendarClient(ctx.userId);
    try {
      const created = await calendar.events.insert({
        calendarId: "primary",
        requestBody: {
          summary: args.summary,
          description: args.description,
          location: args.location,
          ...eventTimes(args.start, args.end),
          attendees: args.attendees?.map((email) => ({ email })),
        },
      });
      const event = serializeEvent(created.data);
      await writeAuditLog(ctx.userId, account.id, "calendar_create", event.id ? [event.id] : [], ctx.runId);
      return JSON.stringify({ created: true, event });
    } catch (e) {
      rethrowCalendarError(e);
    }
  },
};

const update_calendar_event: ToolDef<{
  eventId: string;
  summary?: string;
  start?: string;
  end?: string;
  description?: string;
  location?: string;
  attendees?: string[];
}> = {
  name: "update_calendar_event",
  description:
    "Update an existing event on the user's primary Google Calendar. Requires user approval before it runs.",
  schema: {
    type: "object",
    properties: {
      eventId: { type: "string", description: "Google Calendar event id" },
      summary: { type: "string" },
      start: { type: "string", description: "RFC3339 datetime or YYYY-MM-DD" },
      end: { type: "string", description: "RFC3339 datetime or YYYY-MM-DD" },
      description: { type: "string" },
      location: { type: "string" },
      attendees: {
        type: "array",
        items: { type: "string" },
        description: "Replaces the attendee list when provided",
      },
    },
    required: ["eventId"],
  },
  input: z.object({
    eventId: z.string().min(1),
    summary: z.string().min(1).optional(),
    start: z.string().min(1).optional(),
    end: z.string().min(1).optional(),
    description: z.string().optional(),
    location: z.string().optional(),
    attendees: z.array(z.string().min(1)).max(20).optional(),
  }),
  requiresApproval: true,
  async execute(ctx, args) {
    await checkRateLimit(ctx.userId);
    const { client: calendar, account } = await getCalendarClient(ctx.userId);
    try {
      const patched = await calendar.events.patch({
        calendarId: "primary",
        eventId: args.eventId,
        requestBody: {
          summary: args.summary,
          description: args.description,
          location: args.location,
          ...(args.start && args.end
            ? eventTimes(args.start, args.end)
            : {
                start: args.start ? eventTime(args.start) : undefined,
                end: args.end ? eventTime(args.end) : undefined,
              }),
          attendees: args.attendees?.map((email) => ({ email })),
        },
      });
      const event = serializeEvent(patched.data);
      await writeAuditLog(ctx.userId, account.id, "calendar_update", [args.eventId], ctx.runId);
      return JSON.stringify({ updated: true, event });
    } catch (e) {
      rethrowCalendarError(e);
    }
  },
};

const delete_calendar_event: ToolDef<{ eventId: string }> = {
  name: "delete_calendar_event",
  description:
    "Delete an event from the user's primary Google Calendar. Requires user approval before it runs.",
  schema: {
    type: "object",
    properties: {
      eventId: { type: "string", description: "Google Calendar event id" },
    },
    required: ["eventId"],
  },
  input: z.object({ eventId: z.string().min(1) }),
  requiresApproval: true,
  async execute(ctx, args) {
    await checkRateLimit(ctx.userId);
    const { client: calendar, account } = await getCalendarClient(ctx.userId);
    try {
      await calendar.events.delete({
        calendarId: "primary",
        eventId: args.eventId,
      });
      await writeAuditLog(ctx.userId, account.id, "calendar_delete", [args.eventId], ctx.runId);
      return JSON.stringify({ deleted: true, eventId: args.eventId });
    } catch (e) {
      rethrowCalendarError(e);
    }
  },
};

const TOOLS: Record<string, ToolDef<unknown>> = {
  list_calendar_events: list_calendar_events as ToolDef<unknown>,
  create_calendar_event: create_calendar_event as ToolDef<unknown>,
  update_calendar_event: update_calendar_event as ToolDef<unknown>,
  delete_calendar_event: delete_calendar_event as ToolDef<unknown>,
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
