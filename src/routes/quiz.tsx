import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { HostConsole } from "@/components/quiz/HostConsole";
import { PresentationStage } from "@/components/quiz/PresentationStage";
import { QuizLanding } from "@/components/quiz/QuizLanding";
import { EVENT_CONFIG } from "@/lib/event-config";
import { useQuizSession } from "@/lib/quiz/quiz-store";

type QuizViewMode = "landing" | "host" | "present";

export const Route = createFileRoute("/quiz")({
  validateSearch: (search: Record<string, unknown>): { view?: QuizViewMode } => {
    const raw = search["view"];
    if (raw === "present" || raw === "host" || raw === "landing") {
      return { view: raw };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: `UX 36गढ़ Design Challenge — ${EVENT_CONFIG.upcomingEvent.name} | UX 36गढ़` },
      {
        name: "description",
        content:
          "Test your UX knowledge, spot real UI/UX design bugs, and compete live on the leaderboard at UX 36गढ़ MILAAP 2026.",
      },
      {
        property: "og:title",
        content: `UX 36गढ़ Design Challenge — ${EVENT_CONFIG.upcomingEvent.name}`,
      },
      {
        property: "og:description",
        content:
          "Interactive UX Knowledge Quiz and Spot the UX Bugs design challenge for UX 36गढ़ MILAAP 2026.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: QuizRoutePage,
});

function QuizRoutePage() {
  const navigate = Route.useNavigate();
  const { view } = Route.useSearch();
  const activeView: QuizViewMode = view ?? "landing";
  const [isStandaloneTab, setIsStandaloneTab] = useState(false);

  const { state, rankedParticipants, actions } = useQuizSession();

  useEffect(() => {
    setIsStandaloneTab(window.history.length <= 1);
  }, []);

  function setView(nextView: QuizViewMode) {
    void navigate({
      to: "/quiz",
      search: nextView === "landing" ? {} : { view: nextView },
      replace: false,
    });
  }

  if (activeView === "present") {
    return (
      <PresentationStage
        state={state}
        rankedParticipants={rankedParticipants}
        isStandaloneTab={isStandaloneTab}
        onExitToHost={() => setView("host")}
      />
    );
  }

  if (activeView === "host") {
    return (
      <HostConsole
        state={state}
        rankedParticipants={rankedParticipants}
        actions={actions}
        onSwitchToLanding={() => setView("landing")}
        onSwitchToPresentationInline={() => setView("present")}
      />
    );
  }

  return (
    <QuizLanding
      rankedParticipants={rankedParticipants}
      onStartKnowledgeQuiz={() => {
        actions.setStage("knowledge-quiz");
        setView("host");
      }}
      onStartSpotBugs={() => {
        actions.setStage("spot-bugs");
        setView("host");
      }}
      onOpenHostConsole={() => setView("host")}
      onOpenPresentationInline={() => setView("present")}
      onAddParticipant={actions.addParticipant}
    />
  );
}
