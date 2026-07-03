import { getCollectorStats } from "@/lib/collector/pipeline";
import { CollectorPanel } from "@/components/admin/collector-panel";
import { GlassCard } from "@/components/glass-card";
import { db } from "@/lib/db";

export default async function CollectorPage() {
  let stats;
  let recentLogs: { message: string; level: string; createdAt: Date }[] = [];

  try {
    stats = await getCollectorStats();
    recentLogs = await db.collectionLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { message: true, level: true, createdAt: true },
    });
  } catch {
    stats = {
      pendingJobs: 0,
      runningJobs: 0,
      awaitingReview: 0,
      totalApproved: 0,
      totalRejected: 0,
      totalDuplicates: 0,
      recentJobs: [],
    };
  }

  const statCards = [
    { label: "Awaiting Review", value: stats.awaitingReview },
    { label: "Pending Jobs", value: stats.pendingJobs },
    { label: "Running Jobs", value: stats.runningJobs },
    { label: "Approved", value: stats.totalApproved },
    { label: "Rejected", value: stats.totalRejected },
    { label: "Duplicates Removed", value: stats.totalDuplicates },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">Meme Collector</h1>
      <p className="mt-2 text-muted-foreground">
        Automatically collect Telugu meme templates for moderation review
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <GlassCard key={stat.label}>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-3xl font-bold">{stat.value}</p>
          </GlassCard>
        ))}
      </div>

      <div className="mt-12">
        <h2 className="mb-6 text-xl font-semibold">Start Collection</h2>
        <CollectorPanel />
      </div>

      {stats.recentJobs.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">Recent Jobs</h2>
          <div className="space-y-2">
            {stats.recentJobs.map((job) => (
              <GlassCard key={job.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{job.source}</p>
                  <p className="text-xs text-muted-foreground">
                    {job.imagesDiscovered} discovered · {job.imagesDownloaded} downloaded ·{" "}
                    {job.duplicatesRemoved} duplicates · {job.awaitingReview} awaiting review
                  </p>
                </div>
                <span className="rounded-full bg-zinc-800 px-2 py-1 text-xs capitalize">
                  {job.status}
                </span>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {recentLogs.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">Activity Log</h2>
          <div className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-white/10 p-4 font-mono text-xs">
            {recentLogs.map((log, i) => (
              <div key={i} className={log.level === "error" ? "text-red-400" : log.level === "warn" ? "text-yellow-400" : "text-muted-foreground"}>
                [{log.createdAt.toISOString().slice(11, 19)}] {log.message}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
