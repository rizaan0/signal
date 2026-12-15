const BOILERPLATE =
  /^(view (this|in|online)|having trouble|click here|unsubscribe|you are receiving|this (message|email) was sent|do not reply|manage (your )?preferences|privacy policy|thanks|regards|sent from|check out|learn more|read more|see all|copyright)\b/i;

const NO_REPLY_ADDRESS =
  /(?:^|[<\s"])(?:no[-_.]?reply|do[-_.]?not[-_.]?reply|donotreply|notifications?|newsletter|marketing|promotions?|offers|deals|bounce|mailer-daemon)@/i;

function tidy(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/^(?:re|fw|fwd)\s*:\s*/i, "")
    .replace(/https?:\/\/\S+|\S+@\S+/gi, " ")
    .replace(/[\uFE0F\u20E3]/gu, "")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/(\d)\.(?=\d)/g, "$1 point ")
    .replace(/\bcan['’]t\b/gi, "cannot")
    .replace(/\bwon['’]t\b/gi, "will not")
    .replace(/n['’]t\b/gi, " not")
    .replace(/[’']/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sentenceCase(value: string) {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function senderName(from: string) {
  const domain = from.match(/@([\w.-]+)/)?.[1].toLowerCase() ?? "";
  if (/(^|\.)snapchat\.com$/.test(domain)) return "Snapchat";
  if (/(^|\.)indeed\.(com|co\.uk|co\.in|in)$/.test(domain)) return "Indeed";
  const name = from.split("<")[0].trim().replace(/^"|"$/g, "");
  if (name && !name.includes("@")) return name;
  const host = domain.replace(/\.(?:(?:co|com)\.)?[a-z]{2,}$/, "");
  const local = from.match(/([\w.-]+)@/)?.[1] ?? "";
  const label = /^(gmail|outlook|hotmail|yahoo|icloud)$/.test(host) ? local : host.split(".").pop();
  return sentenceCase(label?.replace(/[._-]+/g, " ") || "Unknown sender");
}

// Rank complete clauses across the body by relevance to the subject and the event.
export function mailHeading(subject: string, body: string, sender: string) {
  const topic = new Set(tidy(subject).toLowerCase().split(" ").filter((word) => word.length > 3));
  let best = "";
  let bestScore = -Infinity;
  for (const [source, isBody] of [[body, true], [subject, false]] as const) {
    for (const line of source.split(/\r?\n|[!?。]+|[.;]\s+|\s+[-–—|]\s+/)) {
      const text = tidy(line
        .replace(/^(?:hi|hello|hey|dear)\b[^,.!]{0,48},\s*/i, "")
        .replace(/[,:\s]+(?:check out|click here|view (?:their|your)|learn more)\b.*/i, ""));
      if (!text || BOILERPLATE.test(text)) continue;
      if (sender === "Indeed") {
        const jobs = text.match(/\b(\d+) new jobs? (?:matching your search|for you|match your preferences)$/i);
        if (jobs) return jobs[1] === "1" ? "One new job matches your search" : `${jobs[1]} new jobs match your search`;
      }
      if (sender === "Snapchat") {
        const added = text.match(/^(?:Snapchat )?(.{1,40}?) (?:has )?added you\b/i);
        if (added) return `${sentenceCase(added[1])} added you on Snapchat`;
      }
      const words = text.toLowerCase().split(" ");
      const matches = new Set(words.filter((word) => topic.has(word))).size;
      const event = /\b(?:is|are|was|were|has|have|will|can|please|sent|added|invited|received|confirmed|scheduled|due|expires|starts|needs|matches|posted|shipped|failed|approved|cancelled)\b/i.test(text);
      const score = Math.min(matches, 3) + (event ? 4 : 0) + (isBody ? 1 : 0)
        - (words.length < 3 ? 3 : 0) - (text.length > 76 ? 4 : 0)
        - (/\b(?:a|the|my|your|to|for|of|in|on|with|and|or|from)$/i.test(text) ? 5 : 0);
      if (score > bestScore) {
        best = text;
        bestScore = score;
      }
    }
  }
  if (!best) return "You received a new message";
  const short = best.length > 76 ? best.slice(0, 77).replace(/\s+\S*$/, "") : best;
  return sentenceCase(short.replace(/\s+(?:a|the|my|your|to|for|of|in|on|with|and|or|from)$/i, ""));
}

export function needsNoReply(from: string, labelIds: string[]) {
  if (labelIds.includes("CATEGORY_PROMOTIONS")) return true;
  return NO_REPLY_ADDRESS.test(from);
}
