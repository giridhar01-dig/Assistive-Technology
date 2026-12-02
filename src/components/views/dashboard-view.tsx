"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { Badge, EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/ui/card";
import { useAsync } from "@/lib/hooks";
import api from "@/lib/api/client";
import { MODULES } from "@/lib/utils/constants";
import { formatRelativeTime } from "@/lib/utils/format";
import { useAuth } from "@/contexts/auth-context";
import type { ActivityEntry, AiJob, Reminder } from "@/lib/types";

function StatCard({
  icon,
  label,
  value,
  href,
}: {
  icon: string;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="ui-card flex items-center gap-4 p-5 no-underline transition-shadow hover:shadow-md"
    >
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text"
      >
        <Icon name={icon} size={22} />
      </span>
      <span className="min-w-0">
        <span className="block text-2xl font-extrabold tabular-nums">{value}</span>
        <span className="block truncate text-sm text-muted">{label}</span>
      </span>
    </Link>
  );
}

export function DashboardPageView() {
  const { user } = useAuth();

  const { data, loading, error, reload } = useAsync(async () => {
    const [reminders, jobs, activity] = await Promise.all([
      api.reminders.list(),
      api.jobs.list(50),
      api.activity.list(),
    ]);
    // Captured here (async context) so render stays pure.
    const fetchedAt = Date.now();
    return { reminders, jobs, activity, fetchedAt };
  }, []);

  if (loading) return <LoadingState label="Loading your dashboard…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const reminders = data?.reminders ?? [];
  const jobs = data?.jobs ?? [];
  const activity = data?.activity ?? [];

  const activeReminders = reminders.filter((r) => !r.isCompleted);
  const nextReminder: Reminder | undefined = activeReminders[0];
  const completedJobs = jobs.filter((j) => j.status === "completed").length;
  const recentActivity: ActivityEntry[] = activity.slice(0, 6);

  const now = data?.fetchedAt ?? 0;
  const recentJobs: AiJob[] = jobs.filter(
    (j) => now - new Date(j.createdAt).getTime() < 7 * 86_400_000
  );

  // Deterministic given the fetched timestamp — no clock read during render.
  const greeting = (() => {
    const hour = new Date(now).getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <>
      <PageHeader
        title={`${greeting}, ${user?.displayName ?? "there"}`}
        description="Here's what's happening across your assistants."
        icon="dashboard"
        actions={
          <Link href="/onboarding" className="ui-btn ui-btn-secondary">
            <Icon name="accessibility" size={18} />
            Accessibility setup
          </Link>
        }
      />

      {/* Stats */}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Overview statistics">
        <li>
          <StatCard
            icon="bell"
            label="Active reminders"
            value={String(activeReminders.length)}
            href="/daily-life"
          />
        </li>
        <li>
          <StatCard
            icon="sparkles"
            label="AI tasks completed"
            value={String(completedJobs)}
            href="/history"
          />
        </li>
        <li>
          <StatCard
            icon="calendar"
            label="Tasks this week"
            value={String(recentJobs.length)}
            href="/history"
          />
        </li>
        <li>
          <StatCard
            icon="history"
            label="Activity entries"
            value={String(activity.length)}
            href="/history"
          />
        </li>
      </ul>

      {/* Next reminder banner */}
      {nextReminder ? (
        <div
          className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border-2 border-primary bg-primary-soft p-5"
          role="status"
        >
          <span aria-hidden="true" className="text-primary-text">
            <Icon name="bell" size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-primary-text">
              Up next
            </p>
            <p className="font-bold">{nextReminder.title}</p>
            <p className="text-sm text-muted">
              {formatRelativeTime(nextReminder.scheduledAt)}
              {nextReminder.description ? ` · ${nextReminder.description}` : ""}
            </p>
          </div>
          <Link href="/daily-life" className="ui-btn ui-btn-primary ui-btn-sm">
            Open reminders
          </Link>
        </div>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Assistants */}
        <section aria-labelledby="assistants-heading">
          <h2 id="assistants-heading" className="mb-4 text-lg font-bold">
            Your assistants
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {MODULES.map((module) => (
              <li key={module.id}>
                <Link
                  href={module.href}
                  className="ui-card flex h-full flex-col gap-2 p-4 no-underline transition-shadow hover:shadow-md"
                >
                  <span className="flex items-center gap-2 font-bold">
                    <span aria-hidden="true" className="text-primary-text">
                      <Icon name={module.icon} size={18} />
                    </span>
                    {module.name.replace(" Assistant", "")}
                  </span>
                  <span className="flex-1 text-sm text-muted">
                    {module.shortDescription}
                  </span>
                  <span className="text-sm font-semibold text-primary-text">
                    Open →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Recent activity */}
        <section aria-labelledby="activity-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="activity-heading" className="text-lg font-bold">
              Recent activity
            </h2>
            <Link href="/history" className="text-sm font-semibold text-primary-text underline">
              View all
            </Link>
          </div>
          {recentActivity.length === 0 ? (
            <EmptyState
              icon="history"
              title="No activity yet"
              description="Actions you take will appear here."
            />
          ) : (
            <ol className="ui-card divide-y divide-border p-0">
              {recentActivity.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3 p-4">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted"
                  >
                    <Icon name="check" size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {entry.action}
                      {entry.detail ? (
                        <span className="font-normal text-muted"> — {entry.detail}</span>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted">{formatRelativeTime(entry.createdAt)}</p>
                  </div>
                  <Badge tone="neutral">{entry.module}</Badge>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
