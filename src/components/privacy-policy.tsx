const sections = [
  ["Gmail and Calendar", "When you connect Google, Signal can read messages and calendar events. Opening Inbox loads message text so Signal can create short headings. During setup, Signal can use sent mail previews to learn your writing style."],
  ["AI requests", "When you use chat, Signal sends your request and relevant results, such as email text or calendar details, to Google Gemini to generate a response."],
  ["What Signal stores", "Signal stores your name, email address, preferences, conversation history and the access tokens used to connect your Google account. If you set up a writing style, Signal saves those preferences with your profile. Signal does not sell your Google data."],
  ["Your choices", "In Account, open Privacy to delete your Signal conversations. This leaves your Gmail messages intact. Open Gmail in Account to disconnect an inbox."],
];

export function PrivacyPolicy({ dense = false }: { dense?: boolean }) {
  return (
    <div className={dense ? "space-y-2.5" : "max-w-[65ch] space-y-6"}>
      {sections.map(([title, text]) => (
        <section key={title}>
          <h2 className={dense ? "text-[13px] font-medium leading-5 text-white" : "section-title"}>{title}</h2>
          <p className={dense ? "mt-1 text-[13px] leading-5 text-pretty text-white/80" : "mt-2 text-base leading-6 text-pretty text-secondary"}>{text}</p>
        </section>
      ))}
      <a
        className={dense ? "inline-block text-[13px] leading-5 text-white underline underline-offset-4" : "inline-block text-sm text-accent underline underline-offset-4"}
        href="https://myaccount.google.com/connections"
      >
        Review Signal access in your Google Account
      </a>
    </div>
  );
}
