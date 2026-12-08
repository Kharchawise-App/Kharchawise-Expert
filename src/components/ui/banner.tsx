const tones = {
  info: "border-forest/15 bg-forest/5 text-forest",
  success: "border-ok/20 bg-ok-soft text-ok",
  warning: "border-warn/20 bg-warn-soft text-warn",
  danger: "border-danger/20 bg-danger-soft text-danger",
};

export function Banner({
  tone = "info",
  children,
}: {
  tone?: keyof typeof tones;
  children: React.ReactNode;
}) {
  return (
    <div role="status" className={`rounded-2xl border px-4 py-3 text-sm leading-6 ${tones[tone]}`}>
      {children}
    </div>
  );
}
