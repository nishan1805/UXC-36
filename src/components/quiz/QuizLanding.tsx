import {
  ArrowRight,
  Bug,
  ExternalLink,
  HelpCircle,
  MonitorPlay,
  SlidersHorizontal,
  Trophy,
} from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNavbar } from "@/components/site/SiteNavbar";
import { SPOT_THE_BUG_ROUNDS, UX_QUIZ_QUESTIONS } from "@/lib/quiz/quiz-data";
import type { RankedParticipant } from "@/lib/quiz/quiz-store";
import { LeaderboardView } from "./LeaderboardView";

interface QuizLandingProps {
  rankedParticipants: RankedParticipant[];
  onStartKnowledgeQuiz: () => void;
  onStartSpotBugs: () => void;
  onOpenHostConsole: () => void;
  onOpenPresentationInline: () => void;
  onAddParticipant: (name: string) => void;
}

export function QuizLanding({
  rankedParticipants,
  onStartKnowledgeQuiz,
  onStartSpotBugs,
  onOpenHostConsole,
  onOpenPresentationInline,
  onAddParticipant,
}: QuizLandingProps) {
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteNavbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
        {/* Hero Header */}
        <section className="pop-card-static bg-cream p-6 sm:p-9 md:p-11">
          <p className="text-xs font-extrabold tracking-widest text-ink/70 uppercase sm:text-sm">
            UX 36गढ़ MILAAP 2026 · Live Interactive Event Experience
          </p>

          <h1 className="mt-3 max-w-4xl font-display text-3xl leading-[1.05] text-ink [text-wrap:balance] sm:text-5xl md:text-6xl">
            UX 36गढ़ Design Challenge
          </h1>

          <p className="mt-4 max-w-2xl text-base font-semibold leading-relaxed text-ink/85 sm:text-lg md:text-xl">
            Test your UX knowledge, challenge your design thinking and compete with fellow
            designers.
          </p>

          {/* Projector & Host Live Setup Bar */}
          <div className="mt-7 flex flex-wrap items-center gap-3 border-t-2 border-ink/15 pt-6">
            <button
              type="button"
              onClick={onOpenHostConsole}
              className="pop-btn cursor-pointer bg-primary px-5 py-3 text-xs text-ink sm:text-sm"
            >
              <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Open Host Console</span>
            </button>

            <a
              href="/quiz?view=present"
              target="_blank"
              rel="noopener noreferrer"
              className="pop-btn bg-sand px-5 py-3 text-xs text-ink sm:text-sm"
            >
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Open Presentation Tab</span>
            </a>

            <button
              type="button"
              onClick={onOpenPresentationInline}
              className="pop-btn cursor-pointer bg-cream px-5 py-3 text-xs text-ink sm:text-sm"
            >
              <MonitorPlay className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Presentation Mode Here</span>
            </button>
          </div>

          <p className="mt-3 text-xs font-semibold text-ink/70 sm:text-sm">
            Projector tip: Open the Presentation Tab on the projector display and control timers,
            answer reveals, and scores live from the Host Console on your laptop — both stay
            synchronised automatically.
          </p>
        </section>

        {/* Two Activity Mode Cards */}
        <section
          aria-label="Challenge activities"
          className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          {/* Activity 1: UX Knowledge Quiz */}
          <article className="pop-card-static flex flex-col justify-between bg-cream p-6 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-extrabold tracking-widest text-ink/65 uppercase">
                  Activity 01 · {UX_QUIZ_QUESTIONS.length} Questions · 20s Timer
                </span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border-[3px] border-ink bg-primary text-ink">
                  <HelpCircle className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              <h2 className="mt-4 font-display text-2xl text-ink sm:text-3xl">UX Knowledge Quiz</h2>

              <p className="mt-3 text-base font-semibold leading-relaxed text-ink/80">
                12 rapid-fire multiple-choice questions covering usability metrics, affordances,
                research methods, information architecture, and ethical design patterns.
              </p>

              <div className="mt-5 border-t-2 border-ink/15 pt-4">
                <p className="font-display text-xs tracking-wider text-ink uppercase">
                  How It Works
                </p>
                <ol className="mt-2.5 space-y-2 text-sm font-semibold text-ink/80">
                  <li>
                    1. One question appears at a time with four options (A–D) and a 20-second timer.
                  </li>
                  <li>
                    2. The host reveals the correct answer and short UX takeaway after time or
                    buzz-in.
                  </li>
                  <li>
                    3. Record the first participant with the right answer to award +1 point live.
                  </li>
                </ol>
              </div>
            </div>

            <div className="mt-7 pt-2">
              <button
                type="button"
                onClick={onStartKnowledgeQuiz}
                className="pop-btn w-full cursor-pointer justify-center bg-primary px-6 py-3.5 text-sm text-ink"
              >
                <span>Start UX Knowledge Quiz</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Activity 2: Spot the UX Bugs */}
          <article className="pop-card-static flex flex-col justify-between bg-sand p-6 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-extrabold tracking-widest text-ink/65 uppercase">
                  Activity 02 · {SPOT_THE_BUG_ROUNDS.length} Visual Rounds · 30–45s Timer
                </span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border-[3px] border-ink bg-cream text-ink">
                  <Bug className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              <h2 className="mt-4 font-display text-2xl text-ink sm:text-3xl">Spot the UX Bugs</h2>

              <p className="mt-3 text-base font-semibold leading-relaxed text-ink/80">
                Three realistic product screens with deliberate usability, contrast, hierarchy, and
                layout mistakes. Inspect fast and estimate the exact count of issues.
              </p>

              <div className="mt-5 border-t-2 border-ink/15 pt-4">
                <p className="font-display text-xs tracking-wider text-ink uppercase">
                  Three Challenge Rounds
                </p>
                <ul className="mt-2.5 space-y-2 text-sm font-semibold text-ink/80">
                  {SPOT_THE_BUG_ROUNDS.map((round) => (
                    <li key={round.id} className="flex items-center justify-between gap-2">
                      <span>
                        Round {round.roundNumber}: {round.title}
                      </span>
                      <span className="text-xs font-extrabold tracking-wide text-ink/70 uppercase">
                        {round.difficulty} · {round.defaultTimerSeconds}s
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs font-semibold text-ink/75">
                  Participants guess how many UX/UI issues are present. Reveal numbered pins on the
                  screen and award proximity points automatically.
                </p>
              </div>
            </div>

            <div className="mt-7 pt-2">
              <button
                type="button"
                onClick={onStartSpotBugs}
                className="pop-btn w-full cursor-pointer justify-center bg-cream px-6 py-3.5 text-sm text-ink"
              >
                <span>Start Spot the UX Bugs</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </article>
        </section>

        {/* Shared Leaderboard Preview & Quick Participant Setup */}
        <section aria-label="Shared event leaderboard" className="mt-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" aria-hidden="true" />
              <h2 className="font-display text-xl text-ink sm:text-2xl">
                Combined Event Standings
              </h2>
            </div>
            <p className="text-xs font-bold text-ink/70 sm:text-sm">
              Scores persist automatically across refreshes and sync between Host & Projector tabs.
            </p>
          </div>

          <LeaderboardView
            participants={rankedParticipants}
            variant="landing"
            onAddParticipant={onAddParticipant}
          />
        </section>
      </main>

      <SiteFooter showRegistrationCta={true} />
    </div>
  );
}
