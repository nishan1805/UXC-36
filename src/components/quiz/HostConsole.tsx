import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  Award,
  Bug,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  ExternalLink,
  HelpCircle,
  Home,
  MonitorPlay,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { EVENT_CONFIG } from "@/lib/event-config";
import {
  computeBugGuessPoints,
  SPOT_THE_BUG_ROUNDS,
  UX_QUIZ_QUESTIONS,
  type BugChallengeId,
  type BugScoringRules,
  type QuizOptionKey,
} from "@/lib/quiz/quiz-data";
import {
  useSyncedTimer,
  type QuizSessionState,
  type QuizStage,
  type RankedParticipant,
} from "@/lib/quiz/quiz-store";
import { FlawedUiCanvas } from "./FlawedUiCanvas";
import { LeaderboardView } from "./LeaderboardView";

interface HostConsoleProps {
  state: QuizSessionState;
  rankedParticipants: RankedParticipant[];
  actions: {
    setStage: (stage: QuizStage) => void;
    startTimer: () => void;
    pauseTimer: () => void;
    resetTimer: (durationSec?: number) => void;
    goToQuizQuestion: (index: number) => void;
    setQuizRevealed: (revealed: boolean) => void;
    awardQuizQuestionPoint: (questionId: string, participantNameOrId: string) => void;
    clearQuizQuestionWinner: (questionId: string) => void;
    restartKnowledgeQuiz: (resetQuizScores?: boolean) => void;
    goToBugRound: (index: number) => void;
    setBugRoundDuration: (roundId: BugChallengeId, seconds: number) => void;
    setBugRevealed: (revealed: boolean) => void;
    setBugSpotlightNumber: (issueNumber: number | null) => void;
    recordBugGuess: (roundId: BugChallengeId, participantNameOrId: string, guess: number) => void;
    removeBugGuess: (roundId: BugChallengeId, participantId: string) => void;
    updateBugScoringRules: (patch: Partial<BugScoringRules>) => void;
    applyBugRoundScores: (roundId: BugChallengeId) => void;
    restartSpotBugs: (resetBugScores?: boolean) => void;
    addParticipant: (name: string) => void;
    updateParticipantScores: (
      participantId: string,
      patch: { name?: string; quizScore?: number; bugScore?: number },
    ) => void;
    removeParticipant: (participantId: string) => void;
    resetFullSession: () => void;
  };
  onSwitchToLanding: () => void;
  onSwitchToPresentationInline: () => void;
}

const OPTION_KEYS: QuizOptionKey[] = ["A", "B", "C", "D"];
const BUG_TIMER_PRESETS = [30, 35, 40, 45];

function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function HostConsole({
  state,
  rankedParticipants,
  actions,
  onSwitchToLanding,
  onSwitchToPresentationInline,
}: HostConsoleProps) {
  const { remainingSec, isExpired } = useSyncedTimer(state);

  const [winnerInput, setWinnerInput] = useState("");
  const [guessParticipantInput, setGuessParticipantInput] = useState("");
  const [guessValueInput, setGuessValueInput] = useState("");
  const [hostPeekPins, setHostPeekPins] = useState(true);
  const [showScoringConfig, setShowScoringConfig] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    null | "restart-quiz" | "restart-bugs" | "reset-all"
  >(null);
  const [roundScoreFeedback, setRoundScoreFeedback] = useState<string | null>(null);

  const currentQuestion = UX_QUIZ_QUESTIONS[state.quizQuestionIndex] ?? UX_QUIZ_QUESTIONS[0];
  const currentBugRound = SPOT_THE_BUG_ROUNDS[state.bugRoundIndex] ?? SPOT_THE_BUG_ROUNDS[0];

  const currentQuestionWinnerId = currentQuestion
    ? state.quizQuestionWinners[currentQuestion.id]
    : undefined;
  const currentQuestionWinner = currentQuestionWinnerId
    ? state.participants.find((p) => p.id === currentQuestionWinnerId)
    : undefined;

  const currentRoundGuesses = currentBugRound
    ? (state.bugRoundGuesses[currentBugRound.id] ?? [])
    : [];
  const currentRoundAwards = currentBugRound
    ? (state.bugRoundAwardedPoints[currentBugRound.id] ?? {})
    : {};

  function handleAwardQuizWinner(event: FormEvent) {
    event.preventDefault();
    if (!currentQuestion || !winnerInput.trim()) return;
    actions.awardQuizQuestionPoint(currentQuestion.id, winnerInput.trim());
    setWinnerInput("");
  }

  function handleRecordBugGuess(event: FormEvent) {
    event.preventDefault();
    if (!currentBugRound) return;
    const cleanedName = guessParticipantInput.trim();
    const numericGuess = Number(guessValueInput);
    if (!cleanedName || guessValueInput.trim() === "" || Number.isNaN(numericGuess)) return;
    actions.recordBugGuess(currentBugRound.id, cleanedName, numericGuess);
    setGuessParticipantInput("");
    setGuessValueInput("");
    setRoundScoreFeedback(null);
  }

  function handleApplyRoundScores() {
    if (!currentBugRound) return;
    actions.applyBugRoundScores(currentBugRound.id);
    setRoundScoreFeedback(
      `Points updated on leaderboard for Round ${currentBugRound.roundNumber}.`,
    );
  }

  const stageItems: { id: QuizStage; label: string }[] = [
    { id: "landing", label: "Welcome Screen" },
    { id: "knowledge-quiz", label: "UX Knowledge Quiz" },
    { id: "spot-bugs", label: "Spot the UX Bugs" },
    { id: "leaderboard", label: "Leaderboard" },
  ];

  return (
    <div className="min-h-screen bg-background text-ink">
      {/* Host Header Bar */}
      <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-primary px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="UX 36गढ़ Home"
              className="flex shrink-0 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <img
                src={EVENT_CONFIG.community.logoSrc}
                alt="UX 36गढ़ official logo"
                className="h-7 w-auto object-contain sm:h-8"
              />
            </Link>
            <span className="h-5 w-[2px] bg-ink/30" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 font-display text-xs tracking-wider text-ink uppercase sm:text-sm">
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Host Console</span>
            </span>
          </div>

          {/* Projector View & Navigation Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSwitchToLanding}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border-2 border-ink bg-cream px-3 py-1.5 font-display text-xs text-ink shadow-[2px_2px_0_var(--ink)] hover:bg-sand"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Quiz Home</span>
            </button>

            <a
              href="/quiz?view=present"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-sm border-2 border-ink bg-sand px-3 py-1.5 font-display text-xs text-ink shadow-[2px_2px_0_var(--ink)] hover:bg-cream"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Presentation Tab</span>
            </a>

            <button
              type="button"
              onClick={onSwitchToPresentationInline}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border-2 border-ink bg-ink px-3 py-1.5 font-display text-xs text-cream shadow-[2px_2px_0_var(--cream)] hover:opacity-90"
            >
              <MonitorPlay className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Present Here</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        {/* Stage Switcher Bar (Controls what the Projector displays live) */}
        <div className="pop-card-static mb-6 flex flex-wrap items-center justify-between gap-3 bg-cream p-3 sm:px-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-extrabold tracking-wider text-ink/70 uppercase">
              Projector Stage:
            </span>
            {stageItems.map((item) => {
              const active = state.stage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    actions.setStage(item.id);
                    setRoundScoreFeedback(null);
                  }}
                  className={`cursor-pointer rounded-sm border-2 border-ink px-3 py-1.5 font-display text-xs whitespace-nowrap transition-colors ${
                    active
                      ? "bg-primary text-ink shadow-[2px_2px_0_var(--ink)]"
                      : "bg-background text-ink/80 hover:bg-sand"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setConfirmAction("reset-all")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border-2 border-ink/35 bg-background px-3 py-1.5 text-xs font-extrabold text-ink/80 hover:border-ink hover:bg-peach"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Full Session</span>
          </button>
        </div>

        {/* Non-blocking Confirmation Strip (replaces browser alert/confirm) */}
        {confirmAction && (
          <div
            role="alert"
            className="pop-card-static mb-6 flex flex-wrap items-center justify-between gap-3 bg-peach p-4"
          >
            <p className="text-sm font-bold text-ink">
              {confirmAction === "reset-all" &&
                "Reset the entire quiz session, all timers, recorded guesses, and leaderboard scores?"}
              {confirmAction === "restart-quiz" &&
                "Restart UX Knowledge Quiz back to Question 01? You can keep or clear Quiz scores."}
              {confirmAction === "restart-bugs" &&
                "Restart Spot the UX Bugs back to Round 1? You can keep or clear Bug Hunt scores."}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {confirmAction === "reset-all" && (
                <button
                  type="button"
                  onClick={() => {
                    actions.resetFullSession();
                    setConfirmAction(null);
                  }}
                  className="cursor-pointer rounded-sm border-2 border-ink bg-destructive px-3 py-1.5 font-display text-xs text-cream"
                >
                  Yes, Reset Everything
                </button>
              )}
              {confirmAction === "restart-quiz" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      actions.restartKnowledgeQuiz(false);
                      setConfirmAction(null);
                    }}
                    className="cursor-pointer rounded-sm border-2 border-ink bg-cream px-3 py-1.5 font-display text-xs text-ink"
                  >
                    Restart Q1 (Keep Scores)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      actions.restartKnowledgeQuiz(true);
                      setConfirmAction(null);
                    }}
                    className="cursor-pointer rounded-sm border-2 border-ink bg-destructive px-3 py-1.5 font-display text-xs text-cream"
                  >
                    Restart Q1 &amp; Clear Quiz Scores
                  </button>
                </>
              )}
              {confirmAction === "restart-bugs" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      actions.restartSpotBugs(false);
                      setConfirmAction(null);
                    }}
                    className="cursor-pointer rounded-sm border-2 border-ink bg-cream px-3 py-1.5 font-display text-xs text-ink"
                  >
                    Restart Round 1 (Keep Scores)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      actions.restartSpotBugs(true);
                      setConfirmAction(null);
                    }}
                    className="cursor-pointer rounded-sm border-2 border-ink bg-destructive px-3 py-1.5 font-display text-xs text-cream"
                  >
                    Restart Round 1 &amp; Clear Bug Scores
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="cursor-pointer rounded-sm border-2 border-ink bg-sand px-3 py-1.5 font-display text-xs text-ink"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Two-Zone Host Workspace: Left Active Deck + Right Live Leaderboard Sidebar */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
          {/* LEFT COLUMN (8/12): Active Stage Controls */}
          <div className="space-y-6 xl:col-span-8">
            {/* Shared Timer Deck (shown during Quiz & Spot the UX Bugs) */}
            {(state.stage === "knowledge-quiz" || state.stage === "spot-bugs") && (
              <section
                aria-label="Synchronized timer controls"
                className="pop-card-static bg-sand p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex items-center gap-2 rounded-sm border-[3px] border-ink px-4 py-2 font-display text-2xl tabular-nums shadow-[3px_3px_0_var(--ink)] ${
                        isExpired ? "bg-destructive text-cream" : "bg-cream text-ink"
                      }`}
                    >
                      {isExpired ? (
                        <>
                          <AlertCircle className="h-5 w-5" aria-hidden="true" />
                          <span>TIME&apos;S UP</span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-5 w-5" aria-hidden="true" />
                          <span>{formatTimer(remainingSec)}</span>
                        </>
                      )}
                    </div>
                    <div className="text-xs font-bold text-ink/75">
                      <p className="uppercase tracking-wider">Synced Projector Timer</p>
                      <p className="tabular-nums">
                        {state.timerRunning
                          ? "Running live"
                          : isExpired
                            ? "Completed"
                            : "Paused / Ready"}{" "}
                        · {state.timerDurationSec}s round
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {state.timerRunning ? (
                      <button
                        type="button"
                        onClick={actions.pauseTimer}
                        className="pop-btn cursor-pointer bg-cream px-4 py-2 text-xs text-ink"
                      >
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>Pause</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={actions.startTimer}
                        className="pop-btn cursor-pointer bg-primary px-4 py-2 text-xs text-ink"
                      >
                        <Play className="h-4 w-4" aria-hidden="true" />
                        <span>{isExpired ? "Restart Timer" : "Start Timer"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => actions.resetTimer()}
                      className="pop-btn cursor-pointer bg-cream px-4 py-2 text-xs text-ink"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                {/* Configurable 30–45s duration presets for Spot the UX Bugs */}
                {state.stage === "spot-bugs" && currentBugRound && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t-2 border-ink/15 pt-3">
                    <span className="text-xs font-extrabold tracking-wider text-ink/70 uppercase">
                      Inspection Duration:
                    </span>
                    {BUG_TIMER_PRESETS.map((sec) => {
                      const active = state.bugRoundTimers[currentBugRound.id] === sec;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => actions.setBugRoundDuration(currentBugRound.id, sec)}
                          className={`cursor-pointer rounded-sm border-2 border-ink px-2.5 py-1 font-display text-xs tabular-nums ${
                            active
                              ? "bg-primary text-ink"
                              : "bg-cream text-ink/80 hover:bg-background"
                          }`}
                        >
                          {sec}s
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* STAGE: LANDING (Projector Welcome Screen) */}
            {state.stage === "landing" && (
              <section className="pop-card-static bg-cream p-6 sm:p-8">
                <p className="text-xs font-extrabold tracking-widest text-ink/70 uppercase">
                  Projector Currently Showing: Welcome Screen
                </p>
                <h2 className="mt-2 font-display text-2xl text-ink sm:text-3xl">
                  Ready to Start the Design Challenge
                </h2>
                <p className="mt-2 text-sm font-semibold text-ink/80 sm:text-base">
                  Open the Presentation Tab on your projector screen, add participants in the
                  sidebar if you&apos;d like, and launch either activity below.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => actions.setStage("knowledge-quiz")}
                    className="pop-btn cursor-pointer justify-center bg-primary px-5 py-4 text-sm text-ink"
                  >
                    <HelpCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Launch UX Knowledge Quiz</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => actions.setStage("spot-bugs")}
                    className="pop-btn cursor-pointer justify-center bg-sand px-5 py-4 text-sm text-ink"
                  >
                    <Bug className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>Launch Spot the UX Bugs</span>
                  </button>
                </div>
              </section>
            )}

            {/* STAGE: ACTIVITY ONE — UX KNOWLEDGE QUIZ */}
            {state.stage === "knowledge-quiz" && currentQuestion && (
              <>
                {/* Question Navigation & Reveal Controls */}
                <section className="pop-card-static bg-cream p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink/15 pb-4">
                    <div>
                      <p className="text-xs font-extrabold tracking-widest text-ink/65 uppercase">
                        Activity 01 · Question {String(currentQuestion.number).padStart(2, "0")}/
                        {String(UX_QUIZ_QUESTIONS.length).padStart(2, "0")}
                      </p>
                      <h2 className="mt-1 font-display text-xl text-ink sm:text-2xl">
                        Q{currentQuestion.number}. {currentQuestion.question}
                      </h2>
                    </div>
                  </div>

                  {/* Quick Jump Bar 01..12 */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {UX_QUIZ_QUESTIONS.map((q, idx) => {
                      const isCurrent = idx === state.quizQuestionIndex;
                      const hasWinner = Boolean(state.quizQuestionWinners[q.id]);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => actions.goToQuizQuestion(idx)}
                          aria-label={`Jump to Question ${q.number}`}
                          className={`inline-flex h-8 w-9 cursor-pointer items-center justify-center rounded-sm border-2 border-ink font-display text-xs tabular-nums ${
                            isCurrent
                              ? "bg-primary text-ink shadow-[2px_2px_0_var(--ink)]"
                              : hasWinner
                                ? "bg-emerald-100 text-emerald-950"
                                : "bg-background text-ink/75 hover:bg-sand"
                          }`}
                        >
                          {String(q.number).padStart(2, "0")}
                        </button>
                      );
                    })}
                  </div>

                  {/* Host Options Preview (shows host-only correct marker even before reveal) */}
                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {OPTION_KEYS.map((key) => {
                      const isCorrect = key === currentQuestion.correctOption;
                      return (
                        <div
                          key={key}
                          className={`flex items-start gap-3 rounded-sm border-2 p-3 ${
                            isCorrect
                              ? "border-emerald-800 bg-emerald-50"
                              : "border-ink/25 bg-background"
                          }`}
                        >
                          <span
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border-2 border-ink font-display text-xs ${
                              isCorrect ? "bg-emerald-700 text-cream" : "bg-sand text-ink"
                            }`}
                          >
                            {key}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-ink">
                              {currentQuestion.options[key]}
                            </p>
                            {isCorrect && (
                              <p className="mt-1 text-[11px] font-extrabold tracking-wide text-emerald-800 uppercase">
                                Host Key: Correct Answer
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Host Explanation Preview */}
                  <div className="mt-3 rounded-sm border-2 border-ink/20 bg-sand/70 px-3.5 py-2.5 text-sm font-semibold text-ink">
                    <span className="font-display text-xs uppercase">Explanation: </span>
                    {currentQuestion.explanation}
                  </div>

                  {/* Main Action Controls: Prev / Reveal / Next / Final Leaderboard */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/15 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => actions.goToQuizQuestion(state.quizQuestionIndex - 1)}
                        disabled={state.quizQuestionIndex === 0}
                        className="pop-btn cursor-pointer bg-cream px-3.5 py-2.5 text-xs text-ink disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Previous</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => actions.setQuizRevealed(!state.quizRevealed)}
                        className={`pop-btn cursor-pointer px-4 py-2.5 text-xs ${
                          state.quizRevealed ? "bg-sand text-ink" : "bg-primary text-ink"
                        }`}
                      >
                        {state.quizRevealed ? (
                          <>
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                            <span>Hide Reveal</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            <span>Reveal Answer</span>
                          </>
                        )}
                      </button>

                      {state.quizQuestionIndex < UX_QUIZ_QUESTIONS.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => actions.goToQuizQuestion(state.quizQuestionIndex + 1)}
                          className="pop-btn cursor-pointer bg-cream px-3.5 py-2.5 text-xs text-ink"
                        >
                          <span>Next Question</span>
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => actions.setStage("leaderboard")}
                          className="pop-btn cursor-pointer bg-primary px-4 py-2.5 text-xs text-ink"
                        >
                          <Trophy className="h-4 w-4" aria-hidden="true" />
                          <span>Show Final Leaderboard</span>
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setConfirmAction("restart-quiz")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border-2 border-ink/30 bg-background px-3 py-2 text-xs font-extrabold text-ink/80 hover:border-ink hover:bg-peach"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Restart Quiz</span>
                    </button>
                  </div>
                </section>

                {/* Record First Correct Participant (+1 Point) */}
                <section className="pop-card-static bg-cream p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-primary" aria-hidden="true" />
                      <h3 className="font-display text-base text-ink sm:text-lg">
                        Award +1 Point (First Correct Answer for Q{currentQuestion.number})
                      </h3>
                    </div>

                    {currentQuestionWinner && (
                      <div className="flex items-center gap-2 rounded-sm border-2 border-ink bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-950">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Awarded to {currentQuestionWinner.name}</span>
                        <button
                          type="button"
                          onClick={() => actions.clearQuizQuestionWinner(currentQuestion.id)}
                          aria-label="Clear awarded point for this question"
                          className="ml-1 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-xs border border-emerald-900/40 hover:bg-emerald-200"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Quick-select existing participants */}
                  {state.participants.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {state.participants.map((p) => {
                        const isWinner = currentQuestionWinnerId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => actions.awardQuizQuestionPoint(currentQuestion.id, p.id)}
                            className={`cursor-pointer rounded-sm border-2 border-ink px-3 py-1.5 text-xs font-extrabold transition-colors ${
                              isWinner
                                ? "bg-primary text-ink shadow-[2px_2px_0_var(--ink)]"
                                : "bg-background text-ink hover:bg-sand"
                            }`}
                          >
                            {isWinner ? "✓ " : "+1 "}
                            {p.name}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Or type a new/existing participant name */}
                  <form onSubmit={handleAwardQuizWinner} className="mt-3 flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={winnerInput}
                      onChange={(e) => setWinnerInput(e.target.value)}
                      placeholder="Type participant name to award +1 point..."
                      aria-label="Winner participant name"
                      className="min-w-[200px] flex-1 rounded-sm border-2 border-ink bg-background px-3 py-2 text-sm font-semibold text-ink placeholder:text-ink/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    />
                    <button
                      type="submit"
                      className="pop-btn cursor-pointer bg-primary px-4 py-2 text-xs text-ink"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Award +1 Point</span>
                    </button>
                  </form>
                </section>
              </>
            )}

            {/* STAGE: ACTIVITY TWO — SPOT THE UX BUGS */}
            {state.stage === "spot-bugs" && currentBugRound && (
              <>
                {/* Round Selector & Reveal Controls */}
                <section className="pop-card-static bg-cream p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink/15 pb-4">
                    <div>
                      <p className="text-xs font-extrabold tracking-widest text-ink/65 uppercase">
                        Activity 02 · Round {currentBugRound.roundNumber} of{" "}
                        {SPOT_THE_BUG_ROUNDS.length} · {currentBugRound.difficulty}
                      </p>
                      <h2 className="mt-1 font-display text-xl text-ink sm:text-2xl">
                        {currentBugRound.title} — {currentBugRound.issues.length} Confirmed Issues
                      </h2>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {SPOT_THE_BUG_ROUNDS.map((r, idx) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            actions.goToBugRound(idx);
                            setRoundScoreFeedback(null);
                          }}
                          className={`cursor-pointer rounded-sm border-2 border-ink px-3 py-1.5 font-display text-xs ${
                            idx === state.bugRoundIndex
                              ? "bg-primary text-ink shadow-[2px_2px_0_var(--ink)]"
                              : "bg-background text-ink/80 hover:bg-sand"
                          }`}
                        >
                          R{r.roundNumber} · {r.difficulty}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Primary Bug Challenge Controls */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          actions.goToBugRound(state.bugRoundIndex - 1);
                          setRoundScoreFeedback(null);
                        }}
                        disabled={state.bugRoundIndex === 0}
                        className="pop-btn cursor-pointer bg-cream px-3.5 py-2 text-xs text-ink disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Prev Round</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => actions.setBugRevealed(!state.bugRevealed)}
                        className={`pop-btn cursor-pointer px-4 py-2 text-xs ${
                          state.bugRevealed ? "bg-sand text-ink" : "bg-primary text-ink"
                        }`}
                      >
                        {state.bugRevealed ? (
                          <>
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                            <span>Hide Reveal on Projector</span>
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4" aria-hidden="true" />
                            <span>Reveal {currentBugRound.issues.length} Issues on Projector</span>
                          </>
                        )}
                      </button>

                      {state.bugRoundIndex < SPOT_THE_BUG_ROUNDS.length - 1 ? (
                        <button
                          type="button"
                          onClick={() => {
                            actions.goToBugRound(state.bugRoundIndex + 1);
                            setRoundScoreFeedback(null);
                          }}
                          className="pop-btn cursor-pointer bg-cream px-3.5 py-2 text-xs text-ink"
                        >
                          <span>Next Round</span>
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => actions.setStage("leaderboard")}
                          className="pop-btn cursor-pointer bg-primary px-4 py-2 text-xs text-ink"
                        >
                          <Trophy className="h-4 w-4" aria-hidden="true" />
                          <span>Show Final Leaderboard</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setHostPeekPins((prev) => !prev)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border-2 border-ink bg-background px-3 py-2 text-xs font-extrabold text-ink hover:bg-sand"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>{hostPeekPins ? "Host Pins: Visible" : "Host Pins: Hidden"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmAction("restart-bugs")}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border-2 border-ink/30 bg-background px-3 py-2 text-xs font-extrabold text-ink/80 hover:border-ink hover:bg-peach"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Restart</span>
                      </button>
                    </div>
                  </div>

                  {/* Host Preview of Flawed UI Screen (click pins to spotlight live on projector) */}
                  <div className="mt-5 rounded-sm border-2 border-ink/20 bg-background p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-ink/75">
                      <span>
                        Host Preview ({currentBugRound.productName}) — click any numbered marker to
                        spotlight it on the projector after reveal.
                      </span>
                      {state.bugSpotlightNumber !== null && (
                        <button
                          type="button"
                          onClick={() => actions.setBugSpotlightNumber(null)}
                          className="cursor-pointer rounded-sm border-2 border-ink bg-sand px-2.5 py-1 font-display text-[11px] text-ink"
                        >
                          Clear Spotlight (#{state.bugSpotlightNumber})
                        </button>
                      )}
                    </div>

                    <FlawedUiCanvas
                      round={currentBugRound}
                      showMarkers={hostPeekPins || state.bugRevealed}
                      spotlightNumber={state.bugSpotlightNumber}
                      onSelectIssue={(num) => actions.setBugSpotlightNumber(num)}
                      size="host"
                    />
                  </div>
                </section>

                {/* Record Participant Guesses & Configurable Scoring Rules */}
                <section className="pop-card-static bg-cream p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink/15 pb-3">
                    <div>
                      <h3 className="font-display text-base text-ink sm:text-lg">
                        Participant Guesses — Round {currentBugRound.roundNumber}
                      </h3>
                      <p className="text-xs font-semibold text-ink/70">
                        Actual confirmed issues: <strong>{currentBugRound.issues.length}</strong> ·
                        Scoring: Exact +{state.bugScoringRules.exactPoints}, ±1 +
                        {state.bugScoringRules.within1Points}, ±2 +
                        {state.bugScoringRules.within2Points}, ±3 +
                        {state.bugScoringRules.within3Points}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowScoringConfig((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border-2 border-ink bg-sand px-3 py-1.5 font-display text-xs text-ink"
                    >
                      <Settings2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{showScoringConfig ? "Hide Scoring Rules" : "Configure Scoring"}</span>
                    </button>
                  </div>

                  {/* Configurable Scoring Rules Panel */}
                  {showScoringConfig && (
                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-sm border-2 border-ink bg-sand/60 p-3.5 sm:grid-cols-4">
                      <label className="text-xs font-bold text-ink">
                        Exact Match (pts)
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={state.bugScoringRules.exactPoints}
                          onChange={(e) =>
                            actions.updateBugScoringRules({ exactPoints: Number(e.target.value) })
                          }
                          className="mt-1 block w-full rounded-sm border-2 border-ink bg-cream px-2.5 py-1.5 font-display text-sm tabular-nums text-ink"
                        />
                      </label>
                      <label className="text-xs font-bold text-ink">
                        Within ±1 (pts)
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={state.bugScoringRules.within1Points}
                          onChange={(e) =>
                            actions.updateBugScoringRules({ within1Points: Number(e.target.value) })
                          }
                          className="mt-1 block w-full rounded-sm border-2 border-ink bg-cream px-2.5 py-1.5 font-display text-sm tabular-nums text-ink"
                        />
                      </label>
                      <label className="text-xs font-bold text-ink">
                        Within ±2 (pts)
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={state.bugScoringRules.within2Points}
                          onChange={(e) =>
                            actions.updateBugScoringRules({ within2Points: Number(e.target.value) })
                          }
                          className="mt-1 block w-full rounded-sm border-2 border-ink bg-cream px-2.5 py-1.5 font-display text-sm tabular-nums text-ink"
                        />
                      </label>
                      <label className="text-xs font-bold text-ink">
                        Within ±3 (pts)
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={state.bugScoringRules.within3Points}
                          onChange={(e) =>
                            actions.updateBugScoringRules({ within3Points: Number(e.target.value) })
                          }
                          className="mt-1 block w-full rounded-sm border-2 border-ink bg-cream px-2.5 py-1.5 font-display text-sm tabular-nums text-ink"
                        />
                      </label>
                    </div>
                  )}

                  {/* Add / Update Numerical Guess Form */}
                  <form onSubmit={handleRecordBugGuess} className="mt-4 flex flex-wrap gap-2">
                    <input
                      type="text"
                      list="quiz-participants-datalist"
                      value={guessParticipantInput}
                      onChange={(e) => setGuessParticipantInput(e.target.value)}
                      placeholder="Participant name..."
                      aria-label="Participant name for guess"
                      className="min-w-[180px] flex-1 rounded-sm border-2 border-ink bg-background px-3 py-2 text-sm font-semibold text-ink placeholder:text-ink/45"
                    />
                    <datalist id="quiz-participants-datalist">
                      {state.participants.map((p) => (
                        <option key={p.id} value={p.name} />
                      ))}
                    </datalist>

                    <input
                      type="number"
                      min={0}
                      max={99}
                      value={guessValueInput}
                      onChange={(e) => setGuessValueInput(e.target.value)}
                      placeholder="Guess #"
                      aria-label="Guessed number of UX/UI issues"
                      className="w-28 rounded-sm border-2 border-ink bg-background px-3 py-2 font-display text-sm tabular-nums text-ink placeholder:font-body placeholder:text-ink/45"
                    />

                    <button
                      type="submit"
                      className="pop-btn cursor-pointer bg-sand px-4 py-2 text-xs text-ink"
                    >
                      Record Guess
                    </button>
                  </form>

                  {/* Recorded Guesses Table */}
                  {currentRoundGuesses.length > 0 ? (
                    <div className="mt-4">
                      <div className="overflow-x-auto rounded-sm border-2 border-ink">
                        <table className="w-full border-collapse text-left text-sm">
                          <thead>
                            <tr className="border-b-2 border-ink bg-sand font-display text-xs uppercase text-ink">
                              <th className="px-3 py-2">Participant</th>
                              <th className="px-3 py-2 text-right">Guess</th>
                              <th className="px-3 py-2 text-right">Difference</th>
                              <th className="px-3 py-2 text-right">Points</th>
                              <th className="px-3 py-2 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-ink/15 bg-background font-semibold">
                            {currentRoundGuesses.map((entry) => {
                              const participant = state.participants.find(
                                (p) => p.id === entry.participantId,
                              );
                              const diff = Math.abs(entry.guess - currentBugRound.issues.length);
                              const projectedPoints = computeBugGuessPoints(
                                entry.guess,
                                currentBugRound.issues.length,
                                state.bugScoringRules,
                              );
                              const alreadyAwarded = currentRoundAwards[entry.participantId];
                              return (
                                <tr key={entry.participantId}>
                                  <td className="px-3 py-2 font-bold text-ink">
                                    {participant?.name ?? "Unknown"}
                                  </td>
                                  <td className="px-3 py-2 text-right font-display tabular-nums">
                                    {entry.guess}
                                  </td>
                                  <td className="px-3 py-2 text-right tabular-nums text-ink/80">
                                    {diff === 0 ? "Exact match" : `Off by ${diff}`}
                                  </td>
                                  <td className="px-3 py-2 text-right font-display tabular-nums text-ink">
                                    +{projectedPoints}
                                    {alreadyAwarded !== undefined && (
                                      <span className="ml-1.5 text-[10px] font-bold text-emerald-800 uppercase">
                                        (Applied)
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-3 py-2 text-right">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        actions.removeBugGuess(
                                          currentBugRound.id,
                                          entry.participantId,
                                        )
                                      }
                                      aria-label={`Remove guess for ${participant?.name ?? "participant"}`}
                                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-sm border border-ink/30 bg-cream text-ink/70 hover:bg-destructive hover:text-cream"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={handleApplyRoundScores}
                          className="pop-btn cursor-pointer bg-primary px-4 py-2.5 text-xs text-ink"
                        >
                          <Award className="h-4 w-4" aria-hidden="true" />
                          <span>Award Round Points to Leaderboard</span>
                        </button>

                        {roundScoreFeedback && (
                          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>{roundScoreFeedback}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-4 rounded-sm border-2 border-dashed border-ink/25 bg-background px-4 py-4 text-center text-xs font-semibold text-ink/70">
                      Record participants&apos; numerical guesses above before or after revealing
                      the round.
                    </p>
                  )}
                </section>

                {/* Predefined Answer Key & Projector Spotlight Selector */}
                <section className="pop-card-static bg-cream p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink/15 pb-3">
                    <div>
                      <h3 className="font-display text-base text-ink sm:text-lg">
                        Predefined Answer Key ({currentBugRound.issues.length} Confirmed Issues)
                      </h3>
                      <p className="text-xs font-semibold text-ink/70">
                        Click any issue below to highlight its marker &amp; explanation on the
                        projector once revealed.
                      </p>
                    </div>
                    {state.bugSpotlightNumber !== null && (
                      <button
                        type="button"
                        onClick={() => actions.setBugSpotlightNumber(null)}
                        className="cursor-pointer rounded-sm border-2 border-ink bg-sand px-3 py-1 font-display text-xs text-ink"
                      >
                        Show All Issues
                      </button>
                    )}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {currentBugRound.issues.map((issue) => {
                      const isSpotlight = state.bugSpotlightNumber === issue.number;
                      return (
                        <button
                          key={issue.number}
                          type="button"
                          onClick={() => actions.setBugSpotlightNumber(issue.number)}
                          className={`flex cursor-pointer items-start gap-3 rounded-sm border-2 p-3 text-left transition-colors ${
                            isSpotlight
                              ? "border-ink bg-sand shadow-[3px_3px_0_var(--ink)]"
                              : "border-ink/25 bg-background hover:border-ink hover:bg-sand/40"
                          }`}
                        >
                          <span
                            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-xs tabular-nums ${
                              isSpotlight ? "bg-[#F83F28] text-cream" : "bg-primary text-ink"
                            }`}
                          >
                            {issue.number}
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-xs text-ink sm:text-sm">
                              {issue.title}
                            </p>
                            <p className="mt-0.5 text-[11px] font-extrabold tracking-wide text-ink/65 uppercase">
                              {issue.location}
                            </p>
                            <p className="mt-1 text-xs font-semibold leading-snug text-ink/80">
                              {issue.explanation}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </>
            )}

            {/* STAGE: LEADERBOARD ON PROJECTOR */}
            {state.stage === "leaderboard" && (
              <section className="pop-card-static bg-cream p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink/15 pb-3">
                  <div>
                    <p className="text-xs font-extrabold tracking-widest text-ink/65 uppercase">
                      Projector Currently Showing: Live Leaderboard Podium
                    </p>
                    <h2 className="mt-1 font-display text-xl text-ink sm:text-2xl">
                      Final Event Standings Preview
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => actions.setStage("knowledge-quiz")}
                      className="cursor-pointer rounded-sm border-2 border-ink bg-sand px-3 py-1.5 font-display text-xs text-ink"
                    >
                      Back to Quiz
                    </button>
                    <button
                      type="button"
                      onClick={() => actions.setStage("spot-bugs")}
                      className="cursor-pointer rounded-sm border-2 border-ink bg-sand px-3 py-1.5 font-display text-xs text-ink"
                    >
                      Back to Bug Hunt
                    </button>
                  </div>
                </div>

                <LeaderboardView participants={rankedParticipants} variant="presentation" />
              </section>
            )}
          </div>

          {/* RIGHT SIDEBAR (4/12): Always-Accessible Live Leaderboard Manager */}
          <aside className="xl:sticky xl:top-20 xl:col-span-4">
            <LeaderboardView
              participants={rankedParticipants}
              variant="host"
              onAddParticipant={actions.addParticipant}
              onUpdateScore={actions.updateParticipantScores}
              onRemoveParticipant={actions.removeParticipant}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
