import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useState } from "react";
import { EVENT_CONFIG } from "@/lib/event-config";
import { SPOT_THE_BUG_ROUNDS, UX_QUIZ_QUESTIONS, type QuizOptionKey } from "@/lib/quiz/quiz-data";
import {
  useSyncedTimer,
  type QuizSessionState,
  type RankedParticipant,
} from "@/lib/quiz/quiz-store";
import { FlawedUiCanvas } from "./FlawedUiCanvas";
import { LeaderboardView } from "./LeaderboardView";

interface PresentationStageProps {
  state: QuizSessionState;
  rankedParticipants: RankedParticipant[];
  isStandaloneTab: boolean;
  onExitToHost?: () => void;
}

const OPTION_KEYS: QuizOptionKey[] = ["A", "B", "C", "D"];

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function PresentationStage({
  state,
  rankedParticipants,
  isStandaloneTab,
  onExitToHost,
}: PresentationStageProps) {
  const { remainingSec, isExpired, progressRatio } = useSyncedTimer(state);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  function toggleFullscreen() {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }

  const currentQuestion = UX_QUIZ_QUESTIONS[state.quizQuestionIndex] ?? UX_QUIZ_QUESTIONS[0];
  const currentBugRound = SPOT_THE_BUG_ROUNDS[state.bugRoundIndex] ?? SPOT_THE_BUG_ROUNDS[0];

  const showTimer = state.stage === "knowledge-quiz" || state.stage === "spot-bugs";
  const isLowTime = showTimer && !isExpired && remainingSec <= 5 && state.timerRunning;

  const progressText =
    state.stage === "knowledge-quiz" && currentQuestion
      ? `UX Knowledge Quiz · ${String(currentQuestion.number).padStart(2, "0")}/${String(
          UX_QUIZ_QUESTIONS.length,
        ).padStart(2, "0")}`
      : state.stage === "spot-bugs" && currentBugRound
        ? `Spot the UX Bugs · Round ${currentBugRound.roundNumber} of ${SPOT_THE_BUG_ROUNDS.length} · ${currentBugRound.difficulty}`
        : state.stage === "leaderboard"
          ? "Shared Leaderboard"
          : "UX 36गढ़ Design Challenge";

  const currentQuestionWinner =
    currentQuestion && state.quizQuestionWinners[currentQuestion.id]
      ? state.participants.find((p) => p.id === state.quizQuestionWinners[currentQuestion.id])
      : undefined;

  const spotlightIssue =
    state.bugRevealed && currentBugRound && state.bugSpotlightNumber !== null
      ? currentBugRound.issues.find((i) => i.number === state.bugSpotlightNumber)
      : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-background text-ink">
      {/* Slim Projector Top Bar — Zero Host Controls */}
      <header className="border-b-[3px] border-ink bg-primary px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <img
              src={EVENT_CONFIG.community.logoSrc}
              alt="UX 36गढ़ official logo"
              className="h-8 w-auto shrink-0 object-contain sm:h-9"
            />
            <span className="hidden h-6 w-[2px] bg-ink/30 sm:inline-block" aria-hidden="true" />
            <p className="truncate font-display text-xs tracking-wider text-ink uppercase sm:text-sm md:text-base">
              {progressText}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {showTimer && (
              <div
                aria-live="polite"
                className={`flex items-center gap-2 rounded-sm border-[3px] border-ink px-3.5 py-1.5 font-display text-lg tabular-nums shadow-[3px_3px_0_var(--ink)] sm:px-4 sm:text-2xl ${
                  isExpired
                    ? "bg-destructive text-cream"
                    : isLowTime
                      ? "bg-[#F83F28] text-cream"
                      : "bg-cream text-ink"
                }`}
              >
                {isExpired ? (
                  <>
                    <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>TIME&apos;S UP</span>
                  </>
                ) : (
                  <>
                    <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{formatTimer(remainingSec)}</span>
                  </>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border-[3px] border-ink bg-cream text-ink shadow-[3px_3px_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {!isStandaloneTab && onExitToHost && (
              <button
                type="button"
                onClick={onExitToHost}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border-[3px] border-ink bg-sand px-3 py-2 font-display text-xs text-ink shadow-[3px_3px_0_var(--ink)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Host View</span>
              </button>
            )}
          </div>
        </div>

        {/* Visual Timer Bar */}
        {showTimer && (
          <div className="mx-auto mt-2.5 h-2 w-full max-w-[1440px] overflow-hidden rounded-xs border-2 border-ink bg-cream">
            <div
              className={`h-full origin-left transition-transform duration-150 ${
                isExpired || isLowTime ? "bg-[#F83F28]" : "bg-ink"
              }`}
              style={{ transform: `scaleX(${progressRatio})` }}
            />
          </div>
        )}
      </header>

      {/* Main Projector Stage */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-6 sm:px-8 sm:py-8">
        {/* 1. Landing / Ready Splash */}
        {state.stage === "landing" && (
          <div className="mx-auto w-full max-w-4xl text-center">
            <div className="pop-card-static bg-cream px-8 py-14 shadow-[8px_8px_0_var(--ink)] sm:px-14 sm:py-16">
              <p className="text-sm font-extrabold tracking-widest text-ink/70 uppercase sm:text-base">
                UX 36गढ़ MILAAP 2026 · Live Stage
              </p>
              <h1 className="mt-4 font-display text-4xl leading-tight text-ink [text-wrap:balance] sm:text-6xl md:text-7xl">
                UX 36गढ़ Design Challenge
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg font-semibold leading-relaxed text-ink/80 sm:text-2xl">
                Test your UX knowledge, challenge your design thinking and compete with fellow
                designers.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-2">
                <div className="rounded-sm border-[3px] border-ink bg-sand p-5">
                  <p className="text-xs font-extrabold tracking-widest text-ink/70 uppercase">
                    Activity 01
                  </p>
                  <p className="mt-1 font-display text-2xl text-ink">UX Knowledge Quiz</p>
                  <p className="mt-1.5 text-sm font-semibold text-ink/80">
                    12 multiple-choice questions · 20 seconds each
                  </p>
                </div>
                <div className="rounded-sm border-[3px] border-ink bg-peach/65 p-5">
                  <p className="text-xs font-extrabold tracking-widest text-ink/70 uppercase">
                    Activity 02
                  </p>
                  <p className="mt-1 font-display text-2xl text-ink">Spot the UX Bugs</p>
                  <p className="mt-1.5 text-sm font-semibold text-ink/80">
                    3 visual UI design challenges · Easy, Medium &amp; Hard
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. Activity One: UX Knowledge Quiz Stage */}
        {state.stage === "knowledge-quiz" && currentQuestion && (
          <div className="mx-auto w-full max-w-5xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm tracking-widest text-ink/70 uppercase sm:text-base">
                Question {String(currentQuestion.number).padStart(2, "0")} of{" "}
                {String(UX_QUIZ_QUESTIONS.length).padStart(2, "0")}
              </span>
              {state.quizRevealed ? (
                <span className="inline-flex items-center gap-1.5 font-display text-sm tracking-wider text-ink uppercase">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  <span>Answer Revealed</span>
                </span>
              ) : isExpired ? (
                <span className="inline-flex items-center gap-1.5 font-display text-sm tracking-wider text-destructive uppercase">
                  <AlertCircle className="h-5 w-5" aria-hidden="true" />
                  <span>Time Expired — Awaiting Reveal</span>
                </span>
              ) : null}
            </div>

            {/* Question Card */}
            <div className="pop-card-static mt-3 bg-cream p-6 shadow-[8px_8px_0_var(--ink)] sm:p-9">
              <h1 className="font-display text-2xl leading-snug text-ink [text-wrap:balance] sm:text-4xl md:text-[2.6rem] md:leading-[1.15]">
                Q{currentQuestion.number}. {currentQuestion.question}
              </h1>
            </div>

            {/* 4 Options Grid (A, B, C, D) */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {OPTION_KEYS.map((key) => {
                const isCorrect = key === currentQuestion.correctOption;
                const revealedCorrect = state.quizRevealed && isCorrect;
                const revealedOther = state.quizRevealed && !isCorrect;

                return (
                  <div
                    key={key}
                    className={`flex items-start gap-4 rounded-sm border-[3px] border-ink p-5 transition-opacity sm:p-6 ${
                      revealedCorrect
                        ? "bg-emerald-100 shadow-[6px_6px_0_var(--ink)] ring-4 ring-emerald-700/35"
                        : revealedOther
                          ? "bg-cream/65 opacity-55 shadow-[2px_2px_0_var(--ink)]"
                          : "bg-cream shadow-[5px_5px_0_var(--ink)]"
                    }`}
                  >
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border-[3px] border-ink font-display text-xl sm:h-12 sm:w-12 sm:text-2xl ${
                        revealedCorrect ? "bg-emerald-700 text-cream" : "bg-sand text-ink"
                      }`}
                    >
                      {key}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-lg font-bold leading-snug text-ink sm:text-xl md:text-2xl">
                        {currentQuestion.options[key]}
                      </p>
                      {revealedCorrect && (
                        <p className="mt-2 inline-flex items-center gap-1.5 font-display text-xs tracking-wider text-emerald-900 uppercase">
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Correct Answer</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Explanation & Point Winner Banner after Reveal */}
            {state.quizRevealed && (
              <div className="pop-card-static mt-6 bg-sand p-5 shadow-[6px_6px_0_var(--ink)] sm:p-6">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <p className="font-display text-xs tracking-widest text-ink/75 uppercase">
                      UX Takeaway · Correct Option {currentQuestion.correctOption}
                    </p>
                    <p className="mt-1.5 text-lg font-bold leading-relaxed text-ink sm:text-xl">
                      {currentQuestion.explanation}
                    </p>
                  </div>

                  {currentQuestionWinner && (
                    <div className="shrink-0 rounded-sm border-[3px] border-ink bg-primary px-4 py-3 text-ink shadow-[4px_4px_0_var(--ink)]">
                      <div className="flex items-center gap-2 font-display text-xs tracking-wider uppercase">
                        <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>+1 Point Awarded</span>
                      </div>
                      <p className="mt-0.5 font-display text-xl">{currentQuestionWinner.name}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. Activity Two: Spot the UX Bugs Stage */}
        {state.stage === "spot-bugs" && currentBugRound && (
          <div className="mx-auto w-full max-w-[1380px]">
            {/* Top Challenge Prompt Banner */}
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold tracking-widest text-ink/70 uppercase sm:text-sm">
                  Round {currentBugRound.roundNumber} of {SPOT_THE_BUG_ROUNDS.length} ·{" "}
                  {currentBugRound.title} · Difficulty: {currentBugRound.difficulty}
                </p>
                <h1 className="mt-1 font-display text-2xl text-ink sm:text-4xl">
                  {state.bugRevealed
                    ? `${currentBugRound.issues.length} UX/UI Issues Identified`
                    : "How many UX/UI issues can you spot?"}
                </h1>
              </div>

              {state.bugRevealed && (
                <div className="rounded-sm border-[3px] border-ink bg-primary px-5 py-2.5 font-display text-lg tabular-nums text-ink shadow-[4px_4px_0_var(--ink)] sm:text-2xl">
                  Total Issues: {currentBugRound.issues.length}
                </div>
              )}
            </div>

            {/* Stage Body: Full UI before reveal, UI + Answer Key Explanations after reveal */}
            <div
              className={
                state.bugRevealed
                  ? "grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
                  : "flex flex-col items-center justify-center"
              }
            >
              <div className={state.bugRevealed ? "lg:col-span-7" : "w-full"}>
                <FlawedUiCanvas
                  round={currentBugRound}
                  showMarkers={state.bugRevealed}
                  spotlightNumber={state.bugSpotlightNumber}
                  size="presentation"
                />
              </div>

              {state.bugRevealed && (
                <div className="lg:col-span-5">
                  {spotlightIssue ? (
                    <div className="pop-card-static bg-cream p-6 shadow-[6px_6px_0_var(--ink)]">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-[#F83F28] font-display text-xl text-cream">
                          {spotlightIssue.number}
                        </span>
                        <div>
                          <p className="text-xs font-extrabold tracking-widest text-ink/65 uppercase">
                            Issue #{spotlightIssue.number} of {currentBugRound.issues.length} ·{" "}
                            {spotlightIssue.location}
                          </p>
                          <h2 className="mt-0.5 font-display text-xl text-ink sm:text-2xl">
                            {spotlightIssue.title}
                          </h2>
                        </div>
                      </div>
                      <p className="mt-4 text-lg font-semibold leading-relaxed text-ink/90">
                        {spotlightIssue.explanation}
                      </p>
                    </div>
                  ) : (
                    <div className="pop-card-static max-h-[68vh] overflow-y-auto bg-cream p-4 shadow-[6px_6px_0_var(--ink)] sm:p-5">
                      <p className="border-b-2 border-ink/15 pb-2.5 font-display text-sm tracking-wider text-ink uppercase">
                        Confirmed UX/UI Issues ({currentBugRound.issues.length})
                      </p>
                      <ol className="mt-3 space-y-2.5">
                        {currentBugRound.issues.map((issue) => (
                          <li
                            key={issue.number}
                            className="flex items-start gap-3 rounded-sm border-2 border-ink/20 bg-background p-3"
                          >
                            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-primary font-display text-xs tabular-nums text-ink">
                              {issue.number}
                            </span>
                            <div className="min-w-0">
                              <p className="font-display text-sm text-ink">{issue.title}</p>
                              <p className="mt-0.5 text-xs font-semibold leading-snug text-ink/80">
                                {issue.explanation}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. Leaderboard Presentation Stage */}
        {state.stage === "leaderboard" && (
          <LeaderboardView participants={rankedParticipants} variant="presentation" />
        )}
      </main>
    </div>
  );
}
