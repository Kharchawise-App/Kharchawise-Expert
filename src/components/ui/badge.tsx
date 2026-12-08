const tones = {
  neutral: "bg-white text-ink border-line",
  forest: "bg-forest/8 text-forest border-forest/15",
  brass: "bg-brass-soft text-brass border-brass/20",
  ok: "bg-ok-soft text-ok border-ok/15",
  warn: "bg-warn-soft text-warn border-warn/20",
  danger: "bg-danger-soft text-danger border-danger/15",
};

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: keyof typeof tones;
}) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function statusTone(status: string): keyof typeof tones {
  if (status === "APPROVED" || status === "ACCEPTED" || status === "COMPLETED") return "ok";
  if (status === "PENDING" || status === "REQUESTED" || status === "DRAFT") return "warn";
  if (status === "REJECTED" || status === "DECLINED" || status === "CANCELLED" || status === "SUSPENDED") {
    return "danger";
  }
  return "neutral";
}
