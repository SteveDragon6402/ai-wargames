"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  AnalyticsReport,
  ConversationClip,
  PaceLabel,
  TesterReport,
  TesterTrackReport,
} from "@/lib/analytics/types";
import { paceLabelText } from "@/lib/analytics/pace";

function PaceBadge({ label }: { label: PaceLabel | null }) {
  const tone =
    label === "above"
      ? "border-emerald-300 bg-emerald-100 text-emerald-950"
      : label === "below"
        ? "border-rose-300 bg-rose-100 text-rose-950"
        : label === "on"
          ? "border-amber-300 bg-amber-100 text-amber-950"
          : "border-[#3c2d1e]/20 bg-[#efe6d4] text-[#6e563a]";
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tone}`}>
      {paceLabelText(label)}
    </span>
  );
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const width = max > 0 ? Math.max(4, Math.round((value / max) * 100)) : 0;
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-[#efe6d4]">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${width}%` }} />
    </div>
  );
}

function DayDots({ activity }: { activity: { date: string }[] }) {
  const set = new Set(activity.map((row) => row.date));
  const today = new Date();
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - (13 - i)));
    return d.toISOString().slice(0, 10);
  });
  return (
    <div className="flex gap-1" title="Last 14 calendar days">
      {days.map((day) => (
        <span
          key={day}
          title={day}
          className={`h-3.5 w-3.5 rounded-sm ${set.has(day) ? "bg-emerald-700" : "bg-[#efe6d4]"}`}
        />
      ))}
    </div>
  );
}

function formatWhen(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function Transcript({ clip }: { clip: ConversationClip }) {
  return (
    <div className="space-y-2 rounded-xl border border-[#3c2d1e]/10 bg-white p-3">
      {clip.turns.map((turn, i) => {
        const you = turn.who === "you" || turn.who === "user";
        return (
          <div key={`${clip.id}-${i}`} className={`flex ${you ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                you ? "bg-[#231b12] text-[#fbf7ee]" : "bg-[#efe6d4] text-[#231b12]"
              }`}
            >
              <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wide opacity-70">{turn.who}</div>
              {turn.text}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TrackCard({ track, onOpen }: { track: TesterTrackReport; onOpen: () => void }) {
  if (!track.used) {
    return (
      <div className="rounded-2xl border border-dashed border-[#3c2d1e]/15 bg-white/50 p-4">
        <div className="text-xs font-bold uppercase tracking-wide text-[#6e563a]">{track.language}</div>
        <div className="font-serif text-lg font-bold text-[#9a8468]">{track.label}</div>
        <p className="mt-1 text-xs text-[#9a8468]">Not used yet</p>
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      className="rounded-2xl border border-[#3c2d1e]/15 bg-white p-4 text-left shadow-sm transition hover:border-[#231b12]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-[#6e563a]">{track.language}</div>
          <div className="font-serif text-lg font-bold">{track.label}</div>
        </div>
        <PaceBadge label={track.pace} />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-[#6e563a]">
        <div>
          Sessions <span className="font-bold text-[#231b12]">{track.sessions}</span>
        </div>
        <div>
          Time <span className="font-bold text-[#231b12]">{track.minutes} min</span>
        </div>
        <div>
          Day <span className="font-bold text-[#231b12]">{track.currentDay}/{track.trackLength}</span>
        </div>
        <div>
          Streak <span className="font-bold text-[#231b12]">{track.streak}d</span>
        </div>
      </dl>
      <p className="mt-2 text-[11px] text-[#6e563a]">{track.dropOff}</p>
    </button>
  );
}

function TesterDetail({
  tester,
  trackId,
  onTrack,
}: {
  tester: TesterReport;
  trackId: string | null;
  onTrack: (id: string) => void;
}) {
  const track = tester.tracks.find((row) => row.track === trackId) ?? tester.tracks.find((row) => row.used) ?? tester.tracks[0];
  const [clipId, setClipId] = useState<string | null>(track.conversations[0]?.id ?? null);
  const clip = track.conversations.find((row) => row.id === clipId) ?? track.conversations[0] ?? null;
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-bold">{tester.user.name}</h2>
        <p className="text-sm text-[#6e563a]">
          {tester.user.email} · {tester.user.role} · last seen {formatWhen(tester.user.lastSeenAt)}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <PaceBadge label={tester.overallPace} />
          <span className="text-xs text-[#6e563a]">
            {tester.totalSessions} sessions · {tester.totalMinutes} min · {tester.returning ? "returning" : "one-day so far"}
          </span>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tester.tracks.map((row) => (
          <TrackCard key={row.track} track={row} onOpen={() => onTrack(row.track)} />
        ))}
      </div>
      {track?.used ? (
        <section className="rounded-2xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-serif text-2xl font-bold">
                {track.label} · {track.language}
              </h3>
              <p className="text-sm text-[#6e563a]">{track.paceDetail}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {tester.tracks
                .filter((row) => row.used)
                .map((row) => (
                  <button
                    key={row.track}
                    type="button"
                    onClick={() => onTrack(row.track)}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      row.track === track.track ? "bg-[#231b12] text-white" : "bg-white text-[#231b12] ring-1 ring-[#3c2d1e]/15"
                    }`}
                  >
                    {row.language}
                  </button>
                ))}
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Sessions" value={String(track.sessions)} />
            <Stat label="Time spent" value={`${track.minutes} min`} />
            <Stat label="Days completed" value={`${track.daysCompleted} / ${track.trackLength}`} />
            <Stat label="Calendar days" value={String(track.calendarDaysActive)} />
            <Stat label="Streak / best" value={`${track.streak} / ${track.bestStreak}`} />
            <Stat label="Help / coach / translate" value={`${track.help} / ${track.coach} / ${track.translate}`} />
            <Stat label="Talk turns logged" value={String(track.talks)} />
            <Stat label="Avg turns / convo" value={String(track.avgTurns)} />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <PaceBadge label={track.pace} />
            <PaceBadge label={track.masteryPace} />
            <span className="text-xs text-[#6e563a]">{track.masteryDetail}</span>
          </div>
          <p className="mt-2 text-xs font-semibold text-[#6e563a]">{track.dropOff}</p>
          <div className="mt-4">
            <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#6e563a]">Retention · last 14 days</div>
            <DayDots activity={track.activity} />
          </div>
          {track.skills.length ? (
            <div className="mt-5">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#6e563a]">Vocab & grammar mastery</div>
              <div className="space-y-2">
                {track.skills.map((skill) => (
                  <div key={skill.id} className="grid grid-cols-[9rem_1fr_2.5rem] items-center gap-2 text-xs">
                    <span>{skill.label}</span>
                    <Bar value={skill.score} max={4} color="bg-[#3d6b5a]" />
                    <span className="text-right font-bold">{skill.score.toFixed(1)}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-[#6e563a]">
                Vocab mastered {track.vocabMastered}
                {track.vocabKnown ? ` of ${track.vocabKnown} seen` : ""}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-xs text-[#6e563a]">{track.masteryDetail}</p>
          )}
          {track.exams.length ? (
            <div className="mt-5">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#6e563a]">Exams & checkpoints</div>
              <ul className="space-y-1 text-sm">
                {track.exams.map((exam, i) => (
                  <li key={`${exam.kind}-${i}`} className="flex justify-between gap-3 rounded-lg bg-white px-3 py-2">
                    <span>{exam.label}</span>
                    <span className="font-bold">
                      {exam.score != null ? `${exam.score}%` : exam.passed ? "Passed" : "Recorded"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="mt-6" id="conversation-transcript">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#6e563a]">Conversations</div>
            {!track.conversations.length ? (
              <p className="text-sm text-[#6e563a]">No transcripts stored yet for this track.</p>
            ) : (
              <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
                <ul className="space-y-1">
                  {track.conversations.map((row) => (
                    <li key={row.id}>
                      <button
                        type="button"
                        onClick={() => setClipId(row.id)}
                        className={`w-full rounded-xl px-3 py-2 text-left text-sm ${
                          clip?.id === row.id ? "bg-[#231b12] text-white" : "bg-white hover:bg-[#efe6d4]"
                        }`}
                      >
                        <div className="font-bold">{row.npc}</div>
                        <div className="text-[11px] opacity-80">
                          {row.scene} · {row.turns.length} turns · {row.source}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
                {clip ? <Transcript clip={clip} /> : null}
              </div>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white px-3 py-2">
      <div className="text-[10px] font-bold uppercase tracking-wide text-[#6e563a]">{label}</div>
      <div className="font-serif text-xl font-bold">{value}</div>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [trackId, setTrackId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    void fetch("/api/admin/analytics")
      .then(async (res) => {
        if (res.status === 403) {
          setError("Admin privileges required. Sign in on the start page using ADMIN_EMAILS or ADMIN_PASSWORD.");
          return;
        }
        if (!res.ok) {
          setError("Could not load analytics.");
          return;
        }
        setReport((await res.json()) as AnalyticsReport);
      })
      .catch(() => setError("Could not load analytics."));
  }, []);

  const testers = useMemo(() => {
    if (!report) return [];
    const q = query.trim().toLowerCase();
    return report.testers.filter((row) => {
      if (!q) return true;
      return row.user.name.toLowerCase().includes(q) || row.user.email.toLowerCase().includes(q);
    });
  }, [report, query]);

  const selected = testers.find((row) => row.user.id === selectedId) ?? null;
  const maxSessions = Math.max(1, ...(report?.overview.tracks.map((row) => row.sessions) ?? [1]));

  if (error) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] p-6 text-[#231b12]">
        <div className="max-w-md rounded-2xl border border-red-800/30 bg-[#fbf7ee] p-6 text-center">
          <h1 className="font-serif text-xl font-bold text-red-900">{error}</h1>
          <a href="/" className="mt-4 inline-block rounded-xl bg-[#231b12] px-5 py-2.5 text-xs font-bold text-white">
            ← Return to Login
          </a>
        </div>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#f5efe2] text-[#231b12]">
        Loading tester analytics…
      </main>
    );
  }

  const { overview } = report;

  return (
    <main className="min-h-dvh bg-[#f5efe2] pb-16 text-[#231b12]">
      <header className="border-b border-[#3c2d1e]/15 bg-[#231b12] px-6 py-4 text-[#fbf7ee]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-amber-300">Instructor · testers</div>
            <h1 className="font-serif text-2xl font-bold">Analytics</h1>
          </div>
          <div className="flex gap-2">
            <a href="/admin" className="rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold hover:bg-white/10">
              Invites & dossiers
            </a>
            <a href="/home" className="rounded-full border border-white/25 px-4 py-1.5 text-xs font-semibold hover:bg-white/10">
              Course hub
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-6 pt-6">
        <section id="analytics-overview" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Kpi label="Testers" value={String(overview.testers)} hint={`${overview.active7d} active in 7 days`} />
          <Kpi label="Sessions" value={String(overview.sessions)} hint={`${overview.minutes} minutes`} />
          <Kpi label="Returning" value={String(overview.returning)} hint="Played on 2+ calendar days" />
          <Kpi label="D1 / D3 / D7" value={`${overview.retention.d1}/${overview.retention.d3}/${overview.retention.d7}%`} hint={`${overview.retention.eligible} eligible testers`} />
          <Kpi
            label="Pace mix"
            value={`${overview.pace.above} / ${overview.pace.on} / ${overview.pace.below}`}
            hint="Above · on · below"
          />
        </section>

        <section id="analytics-pace-rule" className="rounded-2xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-5 text-sm leading-relaxed text-[#5c4934] shadow-sm">
          <h2 className="mb-2 font-serif text-xl font-bold text-[#231b12]">How expected pace is defined</h2>
          {overview.paceRule.split("\n\n").map((para) => (
            <p key={para.slice(0, 24)} className="mt-2">
              {para}
            </p>
          ))}
        </section>

        <section className="rounded-2xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-5 shadow-sm">
          <h2 className="font-serif text-xl font-bold">Each language</h2>
          <div className="mt-4 space-y-3">
            {overview.tracks.map((track) => (
              <div key={track.track} className="grid items-center gap-2 sm:grid-cols-[10rem_1fr_8rem]">
                <div>
                  <div className="text-sm font-bold">{track.label}</div>
                  <div className="text-[11px] text-[#6e563a]">
                    {track.testers} testers · {track.sessions} sessions
                  </div>
                </div>
                <Bar value={track.sessions} max={maxSessions} color="bg-[#8b5e34]" />
                <div className="text-right text-[11px] text-[#6e563a]">
                  {track.pace.above} above · {track.pace.on} on · {track.pace.below} below
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="analytics-retention" className="rounded-2xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-5 shadow-sm">
          <h2 className="font-serif text-xl font-bold">Retention</h2>
          <p className="text-xs text-[#6e563a]">
            Share of testers who came back 1, 3, and 7 calendar days after first use (only counted once they have had that many days).
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Kpi label="Day-1 return" value={`${overview.retention.d1}%`} hint="Back the next day" />
            <Kpi label="Day-3 return" value={`${overview.retention.d3}%`} hint="Used again by day 3+" />
            <Kpi label="Day-7 return" value={`${overview.retention.d7}%`} hint="Used again by day 7+" />
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wide text-[#6e563a]">
                <tr>
                  <th className="py-2">Tester</th>
                  <th>Last 14 days</th>
                  <th>Streak</th>
                  <th>Drop-off</th>
                </tr>
              </thead>
              <tbody>
                {testers.map((tester) => {
                  const used = tester.tracks.filter((row) => row.used);
                  const activity = used.flatMap((row) => row.activity);
                  const drop = used.map((row) => row.dropOff).filter(Boolean)[0] ?? "—";
                  const streak = Math.max(0, ...used.map((row) => row.streak));
                  return (
                    <tr key={tester.user.id} className="border-t border-[#3c2d1e]/10">
                      <td className="py-2 font-semibold">{tester.user.name}</td>
                      <td>
                        <DayDots activity={activity} />
                      </td>
                      <td>{streak}d</td>
                      <td className="text-xs text-[#6e563a]">{drop}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-5 shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-xl font-bold">Testers</h2>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or email"
              className="rounded-xl border border-[#3c2d1e]/20 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wide text-[#6e563a]">
                <tr>
                  <th className="py-2">Name</th>
                  <th>Tracks</th>
                  <th>Sessions</th>
                  <th>Minutes</th>
                  <th>Pace</th>
                  <th>Last seen</th>
                </tr>
              </thead>
              <tbody>
                {testers.map((tester) => (
                  <tr
                    key={tester.user.id}
                    data-testid={`tester-row-${tester.user.email}`}
                    className={`cursor-pointer border-t border-[#3c2d1e]/10 ${selectedId === tester.user.id ? "bg-amber-50" : "hover:bg-white"}`}
                    onClick={() => {
                      setSelectedId(tester.user.id);
                      setTrackId(tester.tracks.find((row) => row.used)?.track ?? null);
                    }}
                  >
                    <td className="py-2">
                      <div className="font-bold">{tester.user.name}</div>
                      <div className="text-[11px] text-[#6e563a]">{tester.user.email}</div>
                    </td>
                    <td className="text-xs">
                      {tester.tracks
                        .filter((row) => row.used)
                        .map((row) => row.language)
                        .join(" · ") || "—"}
                    </td>
                    <td>{tester.totalSessions}</td>
                    <td>{tester.totalMinutes}</td>
                    <td>
                      <PaceBadge label={tester.overallPace} />
                    </td>
                    <td className="text-xs">{formatWhen(tester.user.lastSeenAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="analytics-drilldown">
          {selected ? (
            <TesterDetail
              key={`${selected.user.id}-${trackId ?? "auto"}`}
              tester={selected}
              trackId={trackId}
              onTrack={setTrackId}
            />
          ) : (
            <p className="text-sm text-[#6e563a]">Select a tester to open their drill-down, pace labels, and transcripts.</p>
          )}
        </section>

        <p className="text-[11px] text-[#6e563a]">
          Signed-in testers only. Play from other devices appears here because saves and events sync to the server for that account.
          Generated {formatWhen(overview.generatedAt)}.
        </p>
      </div>
    </main>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-[#3c2d1e]/15 bg-[#fbf7ee] p-4 shadow-sm">
      <div className="text-[10px] font-bold uppercase tracking-wide text-[#6e563a]">{label}</div>
      <div className="font-serif text-3xl font-bold">{value}</div>
      <div className="text-[11px] text-[#6e563a]">{hint}</div>
    </div>
  );
}
