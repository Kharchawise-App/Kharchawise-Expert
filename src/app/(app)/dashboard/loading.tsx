export default function DashboardLoading() {
  return (
    <div className="grid gap-4">
      <div className="h-12 w-64 animate-pulse rounded-2xl bg-line" />
      <div className="h-28 animate-pulse rounded-3xl bg-line/80" />
      <div className="h-28 animate-pulse rounded-3xl bg-line/80" />
    </div>
  );
}
