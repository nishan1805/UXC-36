import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  computeBugGuessPoints,
  DEFAULT_BUG_SCORING_RULES,
  QUIZ_DEFAULT_TIMER_SECONDS,
  SPOT_THE_BUG_ROUNDS,
  UX_QUIZ_QUESTIONS,
  type BugChallengeId,
  type BugScoringRules,
} from "./quiz-data";

export type QuizStage = "landing" | "knowledge-quiz" | "spot-bugs" | "leaderboard";

export interface QuizParticipant {
  id: string;
  name: string;
  quizScore: number;
  bugScore: number;
}

export interface RankedParticipant extends QuizParticipant {
  totalScore: number;
  rank: number;
}

export interface BugRoundGuess {
  participantId: string;
  guess: number;
}

export interface QuizSessionState {
  version: number;
  updatedAt: number;
  stage: QuizStage;

  // Activity 1: UX Knowledge Quiz
  quizQuestionIndex: number;
  quizRevealed: boolean;
  /** Map of questionId -> participantId who won the +1 point for that question */
  quizQuestionWinners: Record<string, string>;

  // Activity 2: Spot the UX Bugs
  bugRoundIndex: number;
  bugRevealed: boolean;
  /** Optional spotlighted bug number (1..N) synced to presentation view after reveal */
  bugSpotlightNumber: number | null;
  /** Configurable inspection timer per round (30..45s) */
  bugRoundTimers: Record<BugChallengeId, number>;
  /** Recorded numeric guesses per round */
  bugRoundGuesses: Record<BugChallengeId, BugRoundGuess[]>;
  /** Points already awarded per round -> participantId -> points (for idempotent recalculation) */
  bugRoundAwardedPoints: Record<BugChallengeId, Record<string, number>>;
  bugScoringRules: BugScoringRules;

  // Shared Synchronized Timer (wall-clock anchored for zero cross-tab drift)
  timerDurationSec: number;
  timerRemainingMs: number;
  timerRunning: boolean;
  timerEndsAt: number | null;

  // Shared Leaderboard
  participants: QuizParticipant[];
}

const STORAGE_KEY = "ux36garh-milaap-quiz-session-v1";
const CHANNEL_NAME = "ux36garh-milaap-quiz-sync-v1";

function createDefaultBugRoundTimers(): Record<BugChallengeId, number> {
  return {
    "food-delivery": SPOT_THE_BUG_ROUNDS[0]?.defaultTimerSeconds ?? 35,
    "ecommerce-checkout": SPOT_THE_BUG_ROUNDS[1]?.defaultTimerSeconds ?? 40,
    "analytics-dashboard": SPOT_THE_BUG_ROUNDS[2]?.defaultTimerSeconds ?? 45,
  };
}

function createEmptyBugGuesses(): Record<BugChallengeId, BugRoundGuess[]> {
  return {
    "food-delivery": [],
    "ecommerce-checkout": [],
    "analytics-dashboard": [],
  };
}

function createEmptyBugAwards(): Record<BugChallengeId, Record<string, number>> {
  return {
    "food-delivery": {},
    "ecommerce-checkout": {},
    "analytics-dashboard": {},
  };
}

export function createInitialQuizState(): QuizSessionState {
  return {
    version: 1,
    updatedAt: 0,
    stage: "landing",
    quizQuestionIndex: 0,
    quizRevealed: false,
    quizQuestionWinners: {},
    bugRoundIndex: 0,
    bugRevealed: false,
    bugSpotlightNumber: null,
    bugRoundTimers: createDefaultBugRoundTimers(),
    bugRoundGuesses: createEmptyBugGuesses(),
    bugRoundAwardedPoints: createEmptyBugAwards(),
    bugScoringRules: { ...DEFAULT_BUG_SCORING_RULES },
    timerDurationSec: QUIZ_DEFAULT_TIMER_SECONDS,
    timerRemainingMs: QUIZ_DEFAULT_TIMER_SECONDS * 1000,
    timerRunning: false,
    timerEndsAt: null,
    participants: [],
  };
}

function createParticipantId(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "designer"}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function findParticipantByName(
  participants: QuizParticipant[],
  rawName: string,
): QuizParticipant | undefined {
  const normalized = rawName.trim().toLowerCase();
  if (!normalized) return undefined;
  return participants.find((p) => p.name.trim().toLowerCase() === normalized);
}

export function rankParticipants(participants: QuizParticipant[]): RankedParticipant[] {
  const sorted = [...participants]
    .map((p) => ({
      ...p,
      totalScore: p.quizScore + p.bugScore,
    }))
    .sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      if (b.quizScore !== a.quizScore) return b.quizScore - a.quizScore;
      if (b.bugScore !== a.bugScore) return b.bugScore - a.bugScore;
      return a.name.localeCompare(b.name);
    });

  let currentRank = 1;
  return sorted.map((item, idx) => {
    const prev = sorted[idx - 1];
    if (prev && item.totalScore < prev.totalScore) {
      currentRank = idx + 1;
    }
    return {
      ...item,
      rank: currentRank,
    };
  });
}

function readStoredState(): QuizSessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuizSessionState>;
    if (!parsed || typeof parsed !== "object") return null;
    const base = createInitialQuizState();
    return {
      ...base,
      ...parsed,
      bugRoundTimers: {
        ...base.bugRoundTimers,
        ...(parsed.bugRoundTimers ?? {}),
      },
      bugRoundGuesses: {
        ...base.bugRoundGuesses,
        ...(parsed.bugRoundGuesses ?? {}),
      },
      bugRoundAwardedPoints: {
        ...base.bugRoundAwardedPoints,
        ...(parsed.bugRoundAwardedPoints ?? {}),
      },
      bugScoringRules: {
        ...base.bugScoringRules,
        ...(parsed.bugScoringRules ?? {}),
      },
      participants: Array.isArray(parsed.participants) ? parsed.participants : [],
      quizQuestionWinners:
        parsed.quizQuestionWinners && typeof parsed.quizQuestionWinners === "object"
          ? parsed.quizQuestionWinners
          : {},
    };
  } catch {
    return null;
  }
}

export function useSyncedTimer(state: QuizSessionState): {
  remainingMs: number;
  remainingSec: number;
  isExpired: boolean;
  progressRatio: number;
} {
  const [now, setNow] = useState<number>(0);

  useEffect(() => {
    if (!state.timerRunning || !state.timerEndsAt) {
      return;
    }
    setNow(Date.now());
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 120);
    return () => window.clearInterval(id);
  }, [state.timerRunning, state.timerEndsAt]);

  const remainingMs =
    state.timerRunning && state.timerEndsAt && now > 0
      ? Math.max(0, state.timerEndsAt - now)
      : Math.max(0, state.timerRemainingMs);

  const remainingSec = Math.ceil(remainingMs / 1000);
  const totalMs = Math.max(1000, state.timerDurationSec * 1000);
  const progressRatio = Math.max(0, Math.min(1, remainingMs / totalMs));
  const isExpired = remainingMs === 0;

  return { remainingMs, remainingSec, isExpired, progressRatio };
}

export function useQuizSession() {
  const [state, setState] = useState<QuizSessionState>(() => createInitialQuizState());
  const [hydrated, setHydrated] = useState(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const tabIdRef = useRef<string>("");

  // Hydrate from localStorage on client mount and set up cross-tab synchronization
  useEffect(() => {
    tabIdRef.current = `tab-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

    const stored = readStoredState();
    if (stored) {
      setState(stored);
    }
    setHydrated(true);

    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event: MessageEvent<{ sender?: string; state?: QuizSessionState }>) => {
        if (event.data?.sender === tabIdRef.current) return;
        if (event.data?.state) {
          setState(event.data.state);
        }
      };
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const latest = readStoredState();
      if (latest) {
        setState(latest);
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
      if (channel) {
        channel.close();
        channelRef.current = null;
      }
    };
  }, []);

  const commit = useCallback((updater: (prev: QuizSessionState) => QuizSessionState) => {
    setState((prev) => {
      const next: QuizSessionState = {
        ...updater(prev),
        updatedAt: Date.now(),
      };
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors in restricted browsing modes
        }
        try {
          channelRef.current?.postMessage({ sender: tabIdRef.current, state: next });
        } catch {
          // Ignore BroadcastChannel errors
        }
      }
      return next;
    });
  }, []);

  // Navigation & Stage Switching
  const setStage = useCallback(
    (stage: QuizStage) => {
      commit((prev) => {
        if (stage === "knowledge-quiz") {
          return {
            ...prev,
            stage,
            timerDurationSec: QUIZ_DEFAULT_TIMER_SECONDS,
            timerRemainingMs: QUIZ_DEFAULT_TIMER_SECONDS * 1000,
            timerRunning: false,
            timerEndsAt: null,
          };
        }
        if (stage === "spot-bugs") {
          const round = SPOT_THE_BUG_ROUNDS[prev.bugRoundIndex] ?? SPOT_THE_BUG_ROUNDS[0];
          const sec = round ? prev.bugRoundTimers[round.id] : 35;
          return {
            ...prev,
            stage,
            timerDurationSec: sec,
            timerRemainingMs: sec * 1000,
            timerRunning: false,
            timerEndsAt: null,
          };
        }
        return {
          ...prev,
          stage,
          timerRunning: false,
          timerEndsAt: null,
        };
      });
    },
    [commit],
  );

  // Timer controls
  const startTimer = useCallback(() => {
    commit((prev) => {
      const remainingMs =
        prev.timerRemainingMs > 0 ? prev.timerRemainingMs : prev.timerDurationSec * 1000;
      return {
        ...prev,
        timerRemainingMs: remainingMs,
        timerRunning: true,
        timerEndsAt: Date.now() + remainingMs,
      };
    });
  }, [commit]);

  const pauseTimer = useCallback(() => {
    commit((prev) => {
      if (!prev.timerRunning || !prev.timerEndsAt) return prev;
      const remainingMs = Math.max(0, prev.timerEndsAt - Date.now());
      return {
        ...prev,
        timerRemainingMs: remainingMs,
        timerRunning: false,
        timerEndsAt: null,
      };
    });
  }, [commit]);

  const resetTimer = useCallback(
    (durationSec?: number) => {
      commit((prev) => {
        const nextSec = durationSec ?? prev.timerDurationSec;
        return {
          ...prev,
          timerDurationSec: nextSec,
          timerRemainingMs: nextSec * 1000,
          timerRunning: false,
          timerEndsAt: null,
        };
      });
    },
    [commit],
  );

  // Activity 1: UX Knowledge Quiz controls
  const goToQuizQuestion = useCallback(
    (index: number) => {
      commit((prev) => {
        const clamped = Math.max(0, Math.min(UX_QUIZ_QUESTIONS.length - 1, index));
        return {
          ...prev,
          stage: "knowledge-quiz",
          quizQuestionIndex: clamped,
          quizRevealed: false,
          timerDurationSec: QUIZ_DEFAULT_TIMER_SECONDS,
          timerRemainingMs: QUIZ_DEFAULT_TIMER_SECONDS * 1000,
          timerRunning: false,
          timerEndsAt: null,
        };
      });
    },
    [commit],
  );

  const setQuizRevealed = useCallback(
    (revealed: boolean) => {
      commit((prev) => {
        const remainingMs =
          prev.timerRunning && prev.timerEndsAt
            ? Math.max(0, prev.timerEndsAt - Date.now())
            : prev.timerRemainingMs;
        return {
          ...prev,
          quizRevealed: revealed,
          timerRemainingMs: revealed ? remainingMs : prev.timerRemainingMs,
          timerRunning: revealed ? false : prev.timerRunning,
          timerEndsAt: revealed ? null : prev.timerEndsAt,
        };
      });
    },
    [commit],
  );

  const awardQuizQuestionPoint = useCallback(
    (questionId: string, participantNameOrId: string) => {
      const cleaned = participantNameOrId.trim();
      if (!cleaned) return;
      commit((prev) => {
        let participants = [...prev.participants];
        const existingById = participants.find((p) => p.id === cleaned);
        const existingByName = existingById ?? findParticipantByName(participants, cleaned);

        let targetId: string;
        if (existingByName) {
          targetId = existingByName.id;
        } else {
          const created: QuizParticipant = {
            id: createParticipantId(cleaned),
            name: cleaned,
            quizScore: 0,
            bugScore: 0,
          };
          participants.push(created);
          targetId = created.id;
        }

        const previousWinnerId = prev.quizQuestionWinners[questionId];
        if (previousWinnerId === targetId) {
          return { ...prev, participants };
        }

        participants = participants.map((p) => {
          if (previousWinnerId && p.id === previousWinnerId) {
            return { ...p, quizScore: Math.max(0, p.quizScore - 1) };
          }
          if (p.id === targetId) {
            return { ...p, quizScore: p.quizScore + 1 };
          }
          return p;
        });

        return {
          ...prev,
          participants,
          quizQuestionWinners: {
            ...prev.quizQuestionWinners,
            [questionId]: targetId,
          },
        };
      });
    },
    [commit],
  );

  const clearQuizQuestionWinner = useCallback(
    (questionId: string) => {
      commit((prev) => {
        const previousWinnerId = prev.quizQuestionWinners[questionId];
        if (!previousWinnerId) return prev;

        const nextWinners = { ...prev.quizQuestionWinners };
        delete nextWinners[questionId];

        const participants = prev.participants.map((p) =>
          p.id === previousWinnerId ? { ...p, quizScore: Math.max(0, p.quizScore - 1) } : p,
        );

        return {
          ...prev,
          participants,
          quizQuestionWinners: nextWinners,
        };
      });
    },
    [commit],
  );

  const restartKnowledgeQuiz = useCallback(
    (resetQuizScores = false) => {
      commit((prev) => ({
        ...prev,
        stage: "knowledge-quiz",
        quizQuestionIndex: 0,
        quizRevealed: false,
        quizQuestionWinners: resetQuizScores ? {} : prev.quizQuestionWinners,
        participants: resetQuizScores
          ? prev.participants.map((p) => ({ ...p, quizScore: 0 }))
          : prev.participants,
        timerDurationSec: QUIZ_DEFAULT_TIMER_SECONDS,
        timerRemainingMs: QUIZ_DEFAULT_TIMER_SECONDS * 1000,
        timerRunning: false,
        timerEndsAt: null,
      }));
    },
    [commit],
  );

  // Activity 2: Spot the UX Bugs controls
  const goToBugRound = useCallback(
    (index: number) => {
      commit((prev) => {
        const clamped = Math.max(0, Math.min(SPOT_THE_BUG_ROUNDS.length - 1, index));
        const round = SPOT_THE_BUG_ROUNDS[clamped] ?? SPOT_THE_BUG_ROUNDS[0];
        const sec = round ? prev.bugRoundTimers[round.id] : 35;
        return {
          ...prev,
          stage: "spot-bugs",
          bugRoundIndex: clamped,
          bugRevealed: false,
          bugSpotlightNumber: null,
          timerDurationSec: sec,
          timerRemainingMs: sec * 1000,
          timerRunning: false,
          timerEndsAt: null,
        };
      });
    },
    [commit],
  );

  const setBugRoundDuration = useCallback(
    (roundId: BugChallengeId, seconds: number) => {
      const clampedSec = Math.max(15, Math.min(120, Math.round(seconds)));
      commit((prev) => {
        const currentRound = SPOT_THE_BUG_ROUNDS[prev.bugRoundIndex];
        const isCurrent = prev.stage === "spot-bugs" && currentRound?.id === roundId;
        return {
          ...prev,
          bugRoundTimers: {
            ...prev.bugRoundTimers,
            [roundId]: clampedSec,
          },
          ...(isCurrent && !prev.timerRunning
            ? {
                timerDurationSec: clampedSec,
                timerRemainingMs: clampedSec * 1000,
                timerEndsAt: null,
              }
            : {}),
        };
      });
    },
    [commit],
  );

  const setBugRevealed = useCallback(
    (revealed: boolean) => {
      commit((prev) => {
        const remainingMs =
          prev.timerRunning && prev.timerEndsAt
            ? Math.max(0, prev.timerEndsAt - Date.now())
            : prev.timerRemainingMs;
        return {
          ...prev,
          bugRevealed: revealed,
          bugSpotlightNumber: revealed ? prev.bugSpotlightNumber : null,
          timerRemainingMs: revealed ? remainingMs : prev.timerRemainingMs,
          timerRunning: revealed ? false : prev.timerRunning,
          timerEndsAt: revealed ? null : prev.timerEndsAt,
        };
      });
    },
    [commit],
  );

  const setBugSpotlightNumber = useCallback(
    (issueNumber: number | null) => {
      commit((prev) => ({
        ...prev,
        bugSpotlightNumber: prev.bugSpotlightNumber === issueNumber ? null : issueNumber,
      }));
    },
    [commit],
  );

  const recordBugGuess = useCallback(
    (roundId: BugChallengeId, participantNameOrId: string, guess: number) => {
      const cleaned = participantNameOrId.trim();
      if (!cleaned || Number.isNaN(guess)) return;
      const clampedGuess = Math.max(0, Math.min(99, Math.round(guess)));
      commit((prev) => {
        const participants = [...prev.participants];
        const existingById = participants.find((p) => p.id === cleaned);
        const existing = existingById ?? findParticipantByName(participants, cleaned);

        let participantId: string;
        if (existing) {
          participantId = existing.id;
        } else {
          const created: QuizParticipant = {
            id: createParticipantId(cleaned),
            name: cleaned,
            quizScore: 0,
            bugScore: 0,
          };
          participants.push(created);
          participantId = created.id;
        }

        const existingGuesses = prev.bugRoundGuesses[roundId] ?? [];
        const hasGuess = existingGuesses.some((g) => g.participantId === participantId);
        const nextGuesses = hasGuess
          ? existingGuesses.map((g) =>
              g.participantId === participantId ? { ...g, guess: clampedGuess } : g,
            )
          : [...existingGuesses, { participantId, guess: clampedGuess }];

        return {
          ...prev,
          participants,
          bugRoundGuesses: {
            ...prev.bugRoundGuesses,
            [roundId]: nextGuesses,
          },
        };
      });
    },
    [commit],
  );

  const removeBugGuess = useCallback(
    (roundId: BugChallengeId, participantId: string) => {
      commit((prev) => {
        const nextGuesses = (prev.bugRoundGuesses[roundId] ?? []).filter(
          (g) => g.participantId !== participantId,
        );
        const prevAward = prev.bugRoundAwardedPoints[roundId]?.[participantId] ?? 0;
        const nextAwardsForRound = { ...(prev.bugRoundAwardedPoints[roundId] ?? {}) };
        delete nextAwardsForRound[participantId];

        const participants =
          prevAward > 0
            ? prev.participants.map((p) =>
                p.id === participantId
                  ? { ...p, bugScore: Math.max(0, p.bugScore - prevAward) }
                  : p,
              )
            : prev.participants;

        return {
          ...prev,
          participants,
          bugRoundGuesses: {
            ...prev.bugRoundGuesses,
            [roundId]: nextGuesses,
          },
          bugRoundAwardedPoints: {
            ...prev.bugRoundAwardedPoints,
            [roundId]: nextAwardsForRound,
          },
        };
      });
    },
    [commit],
  );

  const updateBugScoringRules = useCallback(
    (patch: Partial<BugScoringRules>) => {
      commit((prev) => ({
        ...prev,
        bugScoringRules: {
          exactPoints: Math.max(
            0,
            Math.round(patch.exactPoints ?? prev.bugScoringRules.exactPoints),
          ),
          within1Points: Math.max(
            0,
            Math.round(patch.within1Points ?? prev.bugScoringRules.within1Points),
          ),
          within2Points: Math.max(
            0,
            Math.round(patch.within2Points ?? prev.bugScoringRules.within2Points),
          ),
          within3Points: Math.max(
            0,
            Math.round(patch.within3Points ?? prev.bugScoringRules.within3Points),
          ),
        },
      }));
    },
    [commit],
  );

  const applyBugRoundScores = useCallback(
    (roundId: BugChallengeId) => {
      const round = SPOT_THE_BUG_ROUNDS.find((r) => r.id === roundId);
      if (!round) return;
      const actualCount = round.issues.length;

      commit((prev) => {
        const guesses = prev.bugRoundGuesses[roundId] ?? [];
        const previousAwards = prev.bugRoundAwardedPoints[roundId] ?? {};
        const nextAwards: Record<string, number> = {};

        for (const item of guesses) {
          nextAwards[item.participantId] = computeBugGuessPoints(
            item.guess,
            actualCount,
            prev.bugScoringRules,
          );
        }

        const participants = prev.participants.map((p) => {
          const oldPts = previousAwards[p.id] ?? 0;
          const newPts = nextAwards[p.id] ?? 0;
          if (oldPts === newPts) return p;
          return {
            ...p,
            bugScore: Math.max(0, p.bugScore - oldPts + newPts),
          };
        });

        return {
          ...prev,
          participants,
          bugRoundAwardedPoints: {
            ...prev.bugRoundAwardedPoints,
            [roundId]: nextAwards,
          },
        };
      });
    },
    [commit],
  );

  const restartSpotBugs = useCallback(
    (resetBugScores = false) => {
      commit((prev) => {
        const firstRound = SPOT_THE_BUG_ROUNDS[0];
        const sec = firstRound ? prev.bugRoundTimers[firstRound.id] : 35;
        return {
          ...prev,
          stage: "spot-bugs",
          bugRoundIndex: 0,
          bugRevealed: false,
          bugSpotlightNumber: null,
          bugRoundGuesses: resetBugScores ? createEmptyBugGuesses() : prev.bugRoundGuesses,
          bugRoundAwardedPoints: resetBugScores
            ? createEmptyBugAwards()
            : prev.bugRoundAwardedPoints,
          participants: resetBugScores
            ? prev.participants.map((p) => ({ ...p, bugScore: 0 }))
            : prev.participants,
          timerDurationSec: sec,
          timerRemainingMs: sec * 1000,
          timerRunning: false,
          timerEndsAt: null,
        };
      });
    },
    [commit],
  );

  // Leaderboard participant CRUD
  const addParticipant = useCallback(
    (name: string) => {
      const cleaned = name.trim();
      if (!cleaned) return;
      commit((prev) => {
        if (findParticipantByName(prev.participants, cleaned)) return prev;
        return {
          ...prev,
          participants: [
            ...prev.participants,
            {
              id: createParticipantId(cleaned),
              name: cleaned,
              quizScore: 0,
              bugScore: 0,
            },
          ],
        };
      });
    },
    [commit],
  );

  const updateParticipantScores = useCallback(
    (participantId: string, patch: { name?: string; quizScore?: number; bugScore?: number }) => {
      commit((prev) => ({
        ...prev,
        participants: prev.participants.map((p) => {
          if (p.id !== participantId) return p;
          return {
            ...p,
            name: patch.name !== undefined ? patch.name.trim() || p.name : p.name,
            quizScore:
              patch.quizScore !== undefined
                ? Math.max(0, Math.round(patch.quizScore))
                : p.quizScore,
            bugScore:
              patch.bugScore !== undefined ? Math.max(0, Math.round(patch.bugScore)) : p.bugScore,
          };
        }),
      }));
    },
    [commit],
  );

  const removeParticipant = useCallback(
    (participantId: string) => {
      commit((prev) => {
        const nextWinners: Record<string, string> = {};
        for (const [qId, pId] of Object.entries(prev.quizQuestionWinners)) {
          if (pId !== participantId) nextWinners[qId] = pId;
        }
        const nextGuesses: Record<BugChallengeId, BugRoundGuess[]> = {
          "food-delivery": prev.bugRoundGuesses["food-delivery"].filter(
            (g) => g.participantId !== participantId,
          ),
          "ecommerce-checkout": prev.bugRoundGuesses["ecommerce-checkout"].filter(
            (g) => g.participantId !== participantId,
          ),
          "analytics-dashboard": prev.bugRoundGuesses["analytics-dashboard"].filter(
            (g) => g.participantId !== participantId,
          ),
        };
        const stripId = (rec: Record<string, number>) => {
          const copy = { ...rec };
          delete copy[participantId];
          return copy;
        };
        return {
          ...prev,
          participants: prev.participants.filter((p) => p.id !== participantId),
          quizQuestionWinners: nextWinners,
          bugRoundGuesses: nextGuesses,
          bugRoundAwardedPoints: {
            "food-delivery": stripId(prev.bugRoundAwardedPoints["food-delivery"]),
            "ecommerce-checkout": stripId(prev.bugRoundAwardedPoints["ecommerce-checkout"]),
            "analytics-dashboard": stripId(prev.bugRoundAwardedPoints["analytics-dashboard"]),
          },
        };
      });
    },
    [commit],
  );

  const resetFullSession = useCallback(() => {
    commit(() => createInitialQuizState());
  }, [commit]);

  const rankedParticipants = useMemo(
    () => rankParticipants(state.participants),
    [state.participants],
  );

  return {
    state,
    hydrated,
    rankedParticipants,
    actions: {
      setStage,
      startTimer,
      pauseTimer,
      resetTimer,
      goToQuizQuestion,
      setQuizRevealed,
      awardQuizQuestionPoint,
      clearQuizQuestionWinner,
      restartKnowledgeQuiz,
      goToBugRound,
      setBugRoundDuration,
      setBugRevealed,
      setBugSpotlightNumber,
      recordBugGuess,
      removeBugGuess,
      updateBugScoringRules,
      applyBugRoundScores,
      restartSpotBugs,
      addParticipant,
      updateParticipantScores,
      removeParticipant,
      resetFullSession,
    },
  };
}
