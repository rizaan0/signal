const sections = [
  ["Using Signal", "Signal lets you work with Gmail and Calendar in plain language. You need a Signal account and a Google account you are allowed to connect."],
  ["What you confirm", "Signal can search Gmail and Calendar when you ask. Review a reply, a sent message, or a calendar change before you confirm it. You are responsible for what you approve."],
  ["Google data", "Signal uses the Google data you connect only to provide the features you ask for. Open Account and choose Gmail to disconnect an inbox. Disconnecting stops new access. It does not delete messages already in Gmail."],
  ["Acceptable use", "Use Signal for your own mail and calendar. Do not use it to break the law, harm other people, or interfere with the service."],
  ["The service", "Signal is provided as it is. Features can change or stop. Signal is not Google, and Google does not operate Signal."],
  ["Stopping", "You can stop using Signal at any time. In Account, open Privacy to delete your Signal conversations. That removes chat history in Signal and leaves your Gmail messages in place."],
];

export function TermsOfService({ dense = false }: { dense?: boolean }) {
  return (
    <div className={dense ? "space-y-2.5" : "max-w-[65ch] space-y-6"}>
      {sections.map(([title, text]) => (
        <section key={title}>
          <h2 className={dense ? "text-[13px] font-medium leading-5 text-white" : "section-title"}>{title}</h2>
          <p className={dense ? "mt-1 text-[13px] leading-5 text-pretty text-white/80" : "mt-2 text-base leading-6 text-pretty text-secondary"}>{text}</p>
        </section>
      ))}
    </div>
  );
}
