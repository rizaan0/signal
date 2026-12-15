import assert from "node:assert/strict";
import test from "node:test";
import { inboxBody } from "../src/lib/inbox-body.ts";
import { mailHeading, senderName } from "../src/lib/inbox-copy.ts";

const part = (mimeType, text) => ({
  mimeType,
  body: { data: Buffer.from(text).toString("base64url") },
});

test("Snapchat notification drops the call to action", () => {
  const sender = senderName("Snapchat Team <noreply@accounts.snapchat.com>");
  assert.equal(sender, "Snapchat");
  assert.equal(mailHeading("👻 Monish added you — check out their profile!", "", sender),
    "Monish added you on Snapchat");
});

test("HTML mail can carry the main event well beyond the preview", () => {
  const body = inboxBody(part("text/html", `
    <p>View this email online</p>${"<p>Some introductory copy</p>".repeat(30)}
    <p>We found 10 new jobs matching your search!</p><p>Unsubscribe</p>`));
  const sender = senderName("jobs@indeed.com");
  assert.equal(sender, "Indeed");
  assert.equal(mailHeading("Job alerts", body, sender), "10 new jobs match your search");
});

test("multipart messages ignore attachments and duplicate HTML alternatives", () => {
  const body = inboxBody({ mimeType: "multipart/mixed", parts: [
    { ...part("text/plain", "Attachment"), filename: "notes.txt" },
    { mimeType: "multipart/alternative", parts: [
      part("text/html", "<p>Duplicate</p>"),
      part("text/plain", "Hi Ada, your interview is scheduled for Thursday! 🎉"),
    ] },
  ] });
  assert.doesNotMatch(body, /Attachment|Duplicate/);
  assert.equal(senderName('"Ada Smith" <ada@example.com>'), "Ada Smith");
  assert.equal(mailHeading("Update", body, "Ada Smith"), "Your interview is scheduled for Thursday");
});
