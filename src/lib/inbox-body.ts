import type { gmail_v1 } from "googleapis";
import { compile } from "html-to-text";

const readHtml = compile({
  wordwrap: false,
  selectors: [
    { selector: "a", options: { ignoreHref: true } },
    { selector: "img", format: "skip" },
    { selector: "h1", options: { uppercase: false } },
    { selector: "h2", options: { uppercase: false } },
  ],
});

export function inboxBody(part?: gmail_v1.Schema$MessagePart): string {
  if (!part || part.filename) return "";
  const mime = part.mimeType?.toLowerCase();
  if (part.parts?.length) {
    if (mime === "multipart/alternative") {
      const plain = part.parts.find((child) => child.mimeType === "text/plain");
      return inboxBody(plain) || part.parts.map(inboxBody).find(Boolean) || "";
    }
    return part.parts.map(inboxBody).filter(Boolean).join("\n");
  }
  if (!part.body?.data || (mime !== "text/plain" && mime !== "text/html")) return "";
  const text = Buffer.from(part.body.data, "base64url").toString("utf8");
  return (mime === "text/html" ? readHtml(text) : text).trim();
}
