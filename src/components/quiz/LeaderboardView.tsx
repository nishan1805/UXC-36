import { Crown, Medal, Plus, Trash2, Trophy, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { RankedParticipant } from "@/lib/quiz/quiz-store";

interface LeaderboardViewProps {
  participants: RankedParticipant[];
  variant: "presentation" | "host" | "landing";
  onAddParticipant?: (name: string) => void;
  onUpdateScore?: (participantId: string, patch: { quizScore?: number; bugScore?: number }) => void;
  onRemoveParticipant?: (participantId: string) => void;
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border-2 border-ink bg-primary font-display text-sm text-ink">
        1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border-2 border-ink bg-sand font-display text-sm text-ink">
        2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border-2 border-ink bg-peach font-display text-sm text-ink">
        3
      </span>
    );
  }
  return (
    <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border-2 border-ink/30 bg-background font-display text-sm tabular-nums text-ink/80">
      {rank}
    </span>
  );
}

export function LeaderboardView({
  participants,
  variant,
  onAddParticipant,
  onUpdateScore,
  onRemoveParticipant,
}: LeaderboardViewProps) {
  const [newName, setNewName] = useState("");

  const topThree = participants.slice(0, 3);
  const overallWinner = participants[0];
  const hasWinner = Boolean(overallWinner && overallWinner.totalScore > 0);

  function handleAddSubmit(event: FormEvent) {
    event.preventDefault();
    const cleaned = newName.trim();
    if (!cleaned || !onAddParticipant) return;
    onAddParticipant(cleaned);
    setNewName("");
  }

  if (variant === "presentation") {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <div className="text-center">
          <p className="text-sm font-bold tracking-widest text-ink/70 uppercase">
            UX 36गढ़ MILAAP 2026 · Shared Standings
          </p>
          <h2 className="mt-2 font-display text-4xl text-ink sm:text-5xl md:text-6xl">
            Live Leaderboard
          </h2>
        </div>

        {participants.length === 0 ? (
          <div className="pop-card-static mt-10 bg-cream px-8 py-14 text-center">
            <Trophy className="mx-auto h-12 w-12 text-primary" aria-hidden="true" />
            <p className="mt-4 font-display text-2xl text-ink">Scores Coming Up</p>
            <p className="mt-2 text-lg font-medium text-ink/75">
              Participants and points recorded by the host will appear here in real time.
            </p>
          </div>
        ) : (
          <>
            {/* Overall Winner Spotlight */}
            {hasWinner && overallWinner && (
              <div className="pop-card-static mt-8 bg-primary px-6 py-5 text-center shadow-[6px_6px_0_var(--ink)]">
                <div className="inline-flex items-center gap-2 font-display text-sm tracking-widest text-ink uppercase">
                  <Crown className="h-5 w-5" aria-hidden="true" />
                  <span>Overall Leader</span>
                </div>
                <p className="mt-1 font-display text-3xl text-cream retro-3d-cream sm:text-4xl">
                  {overallWinner.name}
                </p>
                <p className="mt-1 text-base font-bold tabular-nums text-ink">
                  {overallWinner.totalScore} Total Points · {overallWinner.quizScore} Quiz ·{" "}
                  {overallWinner.bugScore} Spot the Bugs
                </p>
              </div>
            )}

            {/* Top 3 Podium Cards */}
            {topThree.length > 0 && (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {topThree.map((entry, idx) => {
                  const tone = idx === 0 ? "bg-sand" : idx === 1 ? "bg-cream" : "bg-peach/60";
                  const placeLabel =
                    idx === 0 ? "1st Place" : idx === 1 ? "2nd Place" : "3rd Place";

                  return (
                    <div
                      key={entry.id}
                      className={`pop-card-static flex flex-col justify-between p-5 ${tone}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-display text-xs tracking-wider text-ink uppercase">
                          <Medal className="h-4 w-4 text-primary" aria-hidden="true" />
                          {placeLabel}
                        </span>
                        <span className="font-display text-2xl tabular-nums text-ink">
                          {entry.totalScore} pts
                        </span>
                      </div>
                      <p className="mt-3 truncate font-display text-xl text-ink">{entry.name}</p>
                      <p className="mt-2 text-xs font-bold tabular-nums text-ink/75">
                        Quiz: {entry.quizScore} · Bugs: {entry.bugScore}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Full Ranked Standings Table */}
            <div className="pop-card-static mt-6 overflow-hidden bg-cream">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b-[3px] border-ink bg-sand font-display text-xs tracking-wider text-ink uppercase">
                      <th className="px-5 py-3.5">Rank</th>
                      <th className="px-5 py-3.5">Participant</th>
                      <th className="px-5 py-3.5 text-right">UX Knowledge Quiz</th>
                      <th className="px-5 py-3.5 text-right">Spot the UX Bugs</th>
                      <th className="px-5 py-3.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-ink/15 text-base font-bold text-ink">
                    {participants.map((entry) => (
                      <tr
                        key={entry.id}
                        className={entry.rank === 1 ? "bg-primary/15" : "bg-cream"}
                      >
                        <td className="px-5 py-3.5">
                          <RankBadge rank={entry.rank} />
                        </td>
                        <td className="px-5 py-3.5 font-display text-lg">{entry.name}</td>
                        <td className="px-5 py-3.5 text-right tabular-nums">{entry.quizScore}</td>
                        <td className="px-5 py-3.5 text-right tabular-nums">{entry.bugScore}</td>
                        <td className="px-5 py-3.5 text-right font-display text-xl tabular-nums">
                          {entry.totalScore}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // Host & Landing interactive/compact leaderboard
  return (
    <div className="pop-card-static bg-cream p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink/15 pb-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-primary" aria-hidden="true" />
          <h3 className="font-display text-base text-ink sm:text-lg">Shared Leaderboard</h3>
        </div>
        <span className="text-xs font-bold tabular-nums text-ink/70">
          {participants.length} {participants.length === 1 ? "participant" : "participants"}
        </span>
      </div>

      {/* Add Participant Form (Host & Landing) */}
      {onAddParticipant && (
        <form onSubmit={handleAddSubmit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Add participant name..."
            aria-label="Participant name"
            className="min-w-0 flex-1 rounded-sm border-2 border-ink bg-background px-3 py-2 text-sm font-semibold text-ink placeholder:text-ink/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
          <button
            type="submit"
            className="pop-btn shrink-0 bg-primary px-3.5 py-2 text-xs text-ink"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </form>
      )}

      {participants.length === 0 ? (
        <p className="mt-4 rounded-sm border-2 border-dashed border-ink/25 bg-background px-4 py-6 text-center text-sm font-medium text-ink/70">
          No participants recorded yet. Add names above or award a point during a question to start
          the leaderboard.
        </p>
      ) : (
        <div className="mt-4 space-y-2">
          {participants.map((entry) => {
            const isLeader = entry.rank === 1 && entry.totalScore > 0;
            return (
              <div
                key={entry.id}
                className={`rounded-sm border-2 border-ink p-3 ${
                  isLeader ? "bg-sand" : "bg-background"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <RankBadge rank={entry.rank} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-display text-sm text-ink">{entry.name}</p>
                        {isLeader && (
                          <Crown className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        )}
                      </div>
                      <p className="text-xs font-semibold tabular-nums text-ink/70">
                        Quiz {entry.quizScore} · Bugs {entry.bugScore}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-display text-lg tabular-nums text-ink">
                      {entry.totalScore}
                    </span>
                    {variant === "host" && onRemoveParticipant && (
                      <button
                        type="button"
                        onClick={() => onRemoveParticipant(entry.id)}
                        aria-label={`Remove ${entry.name}`}
                        title={`Remove ${entry.name}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border-2 border-ink/25 bg-cream text-ink/70 transition-colors hover:border-ink hover:bg-destructive hover:text-cream"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Manual Host Score Controls */}
                {variant === "host" && onUpdateScore && (
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-ink/15 pt-2 text-xs font-bold">
                    <div className="flex items-center gap-1.5">
                      <span className="text-ink/70">Quiz:</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateScore(entry.id, { quizScore: Math.max(0, entry.quizScore - 1) })
                        }
                        aria-label={`Decrease quiz score for ${entry.name}`}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm border-2 border-ink bg-cream text-ink hover:bg-peach"
                      >
                        -
                      </button>
                      <span className="w-6 text-center tabular-nums">{entry.quizScore}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateScore(entry.id, { quizScore: entry.quizScore + 1 })}
                        aria-label={`Increase quiz score for ${entry.name}`}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm border-2 border-ink bg-cream text-ink hover:bg-primary"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-ink/70">Bugs:</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateScore(entry.id, { bugScore: Math.max(0, entry.bugScore - 1) })
                        }
                        aria-label={`Decrease bug score for ${entry.name}`}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm border-2 border-ink bg-cream text-ink hover:bg-peach"
                      >
                        -
                      </button>
                      <span className="w-6 text-center tabular-nums">{entry.bugScore}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateScore(entry.id, { bugScore: entry.bugScore + 1 })}
                        aria-label={`Increase bug score for ${entry.name}`}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm border-2 border-ink bg-cream text-ink hover:bg-primary"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
