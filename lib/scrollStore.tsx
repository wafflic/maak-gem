"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applyLivePivot,
  computeCrewScore,
  forgeScrollSignature,
  solveBardyJourney,
  type BardyJourneyPlan,
  type PivotType,
  type ScrollSignature,
  type VisitorInput,
} from "./bardyMath";
import { SCENIC_ZONE_META, TICKET_PRESETS } from "./scenicProfiles";
import { findScenicRoute } from "./hereAdapter";
import {
  findFastestNeedRelief,
  rankArtifactsForVisitor,
  type FastestNeedReliefResult,
} from "./artifactMatchingEngine";
import {
  deriveTileIdsFromMirror,
  GOOGLE_SYNC_PROFILES,
  type CareerId,
  type HobbyId,
  type NationalityId,
} from "./personalBridges";

const STORAGE_KEY = "maak-gem-hack723-v3";

const CREW_ALIASES = [
  "Crew Lotus-47",
  "Crew Scarab-18",
  "Crew Papyrus-72",
  "Crew Falcon-09",
  "Crew Nile-33",
  "Crew Ankh-64",
];

export type ZoneSentiment = "liked" | "disliked";
export type ViewMode = "visitor" | "builder";
export type AuthMode = "signed_out" | "google" | "guest";
export type TicketTierId =
  | "foreign_adult"
  | "foreign_student"
  | "egyptian_adult"
  | "egyptian_student";
export type PaymentMethodId = "apple_pay" | "card" | "meeza";

export interface BookedTicket {
  bookingCode: string;
  tier: TicketTierId;
  tierLabelEn: string;
  tierLabelAr: string;
  visitDate: string;
  entrySlot: string;
  quantity: number;
  includePrintedScroll: boolean;
  paymentMethod: PaymentMethodId;
  totalEgp: number;
  bookedAtIso: string;
}

export interface BardySessionState {
  input: VisitorInput;
  viewMode: ViewMode;
  authMode: AuthMode;
  googleEmail: string | null;
  googlePicture: string | null;
  bookedTicket: BookedTicket | null;
  visitorName: string;
  nationality: NationalityId;
  career: CareerId;
  hobby: HobbyId;
  completedZoneIds: string[];
  polishedZoneIds: string[];
  vibeStampsByZone: Record<string, string>;
  sentimentByZone: Record<string, ZoneSentiment>; // Anonymous liked/disliked zone telemetry
  guessAccuraciesByZone: Record<string, number>;
  photoStationIds: string[];
  activePivot: PivotType | null;
  crowdOverrides: Record<string, number>;
  quietMode: boolean;
  largeText: boolean;
  crewAlias: string;
  visit2HistoryZoneIds: string[];
  googleSyncDiscardedNote: string | null;
  urgentNeedInjection?: {
    afterIdx: number;
    relief: FastestNeedReliefResult;
  } | null;
}

const DEFAULT_PRESET = TICKET_PRESETS[0];

function makeInitialState(): BardySessionState {
  return {
    input: {
      timeBudgetMin: DEFAULT_PRESET.timeBudgetMin,
      uberExitBufferMin: DEFAULT_PRESET.uberExitBufferMin,
      groupChip: DEFAULT_PRESET.groupChip,
      selectedTileIds: [...DEFAULT_PRESET.selectedTileIds],
      isVisit2: DEFAULT_PRESET.isVisit2,
      visitedZoneIds: [...DEFAULT_PRESET.visitedZoneIds],
      isAdult18Plus: DEFAULT_PRESET.isAdult18Plus,
      accessibilityFlags: { ...DEFAULT_PRESET.accessibilityFlags },
      googleKeywords: [],
    },
    viewMode: "visitor",
    authMode: "signed_out",
    googleEmail: null,
    googlePicture: null,
    bookedTicket: null,
    visitorName: "SARAH",
    nationality: "european",
    career: "engineer",
    hobby: "photography",
    completedZoneIds: [],
    polishedZoneIds: [],
    vibeStampsByZone: {},
    sentimentByZone: {},
    guessAccuraciesByZone: {},
    photoStationIds: [],
    activePivot: null,
    crowdOverrides: {},
    quietMode: false,
    largeText: false,
    crewAlias: CREW_ALIASES[0],
    visit2HistoryZoneIds: [],
    googleSyncDiscardedNote: null,
  };
}

interface BardyContextValue {
  state: BardySessionState;
  plan: BardyJourneyPlan;
  artifactMatch: ReturnType<typeof rankArtifactsForVisitor>;
  signature: ScrollSignature;
  crewScore: ReturnType<typeof computeCrewScore>;
  hydrated: boolean;
  setViewMode: (mode: ViewMode) => void;
  continueAsGuest: () => void;
  signOutGoogle: () => void;
  applyRealGoogleSignIn: (profile: {
    name: string;
    email: string;
    picture?: string;
    locale?: string;
  }) => void;
  confirmTicketBooking: (
    ticket: Omit<BookedTicket, "bookingCode" | "bookedAtIso">
  ) => void;
  clearTicketBooking: () => void;
  applyPreset: (presetId: string) => void;
  updateInput: (patch: Partial<VisitorInput>) => void;
  setVisitorName: (name: string) => void;
  setPersonalMirror: (patch: {
    nationality?: NationalityId;
    career?: CareerId;
    hobby?: HobbyId;
  }) => void;
  toggleTile: (tileId: string) => void;
  toggleAccessibility: (key: keyof VisitorInput["accessibilityFlags"]) => void;
  applyGoogleSyncProfile: (profileId: string) => void;
  clearGoogleSyncNote: () => void;
  markPolished: (zoneId: string) => void;
  completeStop: (zoneId: string) => void;
  setVibeStamp: (zoneId: string, stampId: string) => void;
  setZoneSentiment: (zoneId: string, sentiment: ZoneSentiment) => void;
  recordGuess: (zoneId: string, accuracyPct: number) => void;
  togglePhotoSnap: (zoneId: string) => void;
  triggerPivot: (
    pivot: PivotType | null,
    currentZoneId?: string,
    currentStopIdx?: number
  ) => FastestNeedReliefResult | null;
  toggleQuietMode: () => void;
  toggleLargeText: () => void;
  startVisit2: () => void;
  resetSession: () => void;
}

const BardyContext = createContext<BardyContextValue | null>(null);

export function BardyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BardySessionState>(makeInitialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BardySessionState>;
        if (parsed && parsed.input) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setState((prev) => ({
            ...prev,
            ...parsed,
            input: {
              ...prev.input,
              ...parsed.input,
              googleKeywords: [],
              accessibilityFlags: {
                ...prev.input.accessibilityFlags,
                ...(parsed.input?.accessibilityFlags ?? {}),
              },
            },
            googleSyncDiscardedNote: null,
          }));
        }
      }
    } catch {
      // Ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  // Persist locally — Egypt PDPL strict: strip RAM-only Google email, keywords & sync note
  useEffect(() => {
    if (!hydrated) return;
    try {
      const sanitized: BardySessionState = {
        ...state,
        googleEmail: null,
        googlePicture: null,
        input: { ...state.input, googleKeywords: [] },
        googleSyncDiscardedNote: null,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Private-mode fallback
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("bardy-text-lg", state.largeText);
  }, [state.largeText]);

  // Live crowd overrides also respect zones the visitor disliked (gentle deprioritization)
  const effectiveCrowdOverrides = useMemo(() => {
    const next = { ...state.crowdOverrides };
    for (const [zid, sent] of Object.entries(state.sentimentByZone)) {
      if (sent === "disliked") {
        next[zid] = 0.96;
      }
    }
    return next;
  }, [state.crowdOverrides, state.sentimentByZone]);

  const basePlan = useMemo(
    () =>
      solveBardyJourney(
        state.input,
        effectiveCrowdOverrides,
        state.activePivot,
        state.completedZoneIds
      ),
    [state.input, effectiveCrowdOverrides, state.activePivot, state.completedZoneIds]
  );

  // Stage E2: Hard Fastest-Next-Stop Need Interrupt — immediately splice nearest relief node at stops[afterIdx + 1]
  const plan = useMemo(() => {
    const inj = state.urgentNeedInjection;
    if (!inj) return basePlan;
    const { afterIdx, relief } = inj;
    const stops = [...basePlan.stops];
    const currentZone = stops[Math.min(afterIdx, Math.max(0, stops.length - 1))]?.zoneId ?? "GATE2";
    // If current stop is already the relief zone, avoid duplicating it
    if (currentZone === relief.zoneId) return basePlan;
    // Remove any duplicate of relief.zoneId anywhere else in the route so it moves cleanly to NEXT STOP
    const existingIdx = stops.findIndex((s) => s.zoneId === relief.zoneId);
    if (existingIdx !== -1) {
      stops.splice(existingIdx, 1);
    }
    const safeInsertAt = Math.min(stops.length, Math.max(1, afterIdx + 1));
    const legRoute = findScenicRoute(
      currentZone,
      relief.zoneId,
      basePlan.classification.routingWeights
    );
    const meta = SCENIC_ZONE_META[relief.zoneId];
    const injectedStop = {
      zoneId: relief.zoneId,
      arrivalMin: (stops[safeInsertAt - 1]?.arrivalMin ?? 0) + (stops[safeInsertAt - 1]?.dwellMin ?? 15) + relief.walkMin,
      dwellMin: Math.min(18, meta?.defaultDwellMin ?? 15),
      walkFromPrevMin: legRoute?.totalMinutes ?? relief.walkMin,
      scenic: meta?.scenic ?? { awe: 0.4, calm: 0.9, intimacy: 0.7, contrast: 0.5 },
      utilityScore: 1.0,
      isRestBreak: relief.zoneId === "COMM" || relief.zoneId === "GARDENS",
      isRareGem: relief.zoneId.startsWith("CAVE_") || relief.zoneId === "Z09",
      routeToHere: legRoute,
    };
    stops.splice(safeInsertAt, 0, injectedStop);
    return {
      ...basePlan,
      stops,
      totalWalkMin: basePlan.totalWalkMin + injectedStop.walkFromPrevMin,
    };
  }, [basePlan, state.urgentNeedInjection]);

  const artifactMatch = useMemo(
    () =>
      rankArtifactsForVisitor({
        nationality: state.nationality,
        career: state.career,
        hobby: state.hobby,
        groupChip: state.input.groupChip,
        stepFree: state.input.accessibilityFlags.stepFree,
        lowSensory: state.input.accessibilityFlags.lowSensory,
        visitedZoneIds: state.input.visitedZoneIds,
        sentimentByZone: state.sentimentByZone,
      }),
    [
      state.nationality,
      state.career,
      state.hobby,
      state.input.groupChip,
      state.input.accessibilityFlags.stepFree,
      state.input.accessibilityFlags.lowSensory,
      state.input.visitedZoneIds,
      state.sentimentByZone,
    ]
  );

  const crewScore = useMemo(() => {
    const accs = Object.values(state.guessAccuraciesByZone);
    const walked =
      state.completedZoneIds.length > 0
        ? state.completedZoneIds
        : plan.stops.map((s) => s.zoneId);
    const tookRest = walked.includes("COMM") || walked.includes("GARDENS");
    return computeCrewScore(accs, walked, tookRest);
  }, [state.guessAccuraciesByZone, state.completedZoneIds, plan.stops]);

  const signature = useMemo(() => {
    const walked =
      state.completedZoneIds.length > 0
        ? state.completedZoneIds
        : plan.stops.map((s) => s.zoneId);
    return forgeScrollSignature({
      archetypeId: plan.classification.primary.id,
      stopIds: walked,
      crewScore: crewScore.total,
      vibeStamps: Object.values(state.vibeStampsByZone),
      pivotUsed: state.activePivot,
    });
  }, [
    plan.classification.primary.id,
    plan.stops,
    state.completedZoneIds,
    crewScore.total,
    state.vibeStampsByZone,
    state.activePivot,
  ]);

  const applyPreset = useCallback((presetId: string) => {
    const preset = TICKET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const aliasIdx = TICKET_PRESETS.findIndex((p) => p.id === presetId);
    const nat: NationalityId =
      presetId === "local_visit2" || presetId === "rehla_bus"
        ? "egyptian"
        : presetId === "tight_solo"
        ? "chinese"
        : "european";
    const car: CareerId =
      presetId === "rehla_bus"
        ? "student"
        : presetId === "tight_solo"
        ? "engineer"
        : presetId === "local_visit2"
        ? "artist"
        : "doctor";
    const hob: HobbyId =
      presetId === "foreign_family"
        ? "food"
        : presetId === "tight_solo"
        ? "photography"
        : "sailing";

    setState((prev) => ({
      ...prev,
      nationality: nat,
      career: car,
      hobby: hob,
      input: {
        timeBudgetMin: preset.timeBudgetMin,
        uberExitBufferMin: preset.uberExitBufferMin,
        groupChip: preset.groupChip,
        selectedTileIds: [...preset.selectedTileIds],
        isVisit2: preset.isVisit2,
        visitedZoneIds:
          preset.visitedZoneIds.length > 0
            ? [...preset.visitedZoneIds]
            : prev.visit2HistoryZoneIds,
        isAdult18Plus: preset.isAdult18Plus,
        accessibilityFlags: { ...preset.accessibilityFlags },
        googleKeywords: [],
      },
      completedZoneIds: [],
      polishedZoneIds: [],
      vibeStampsByZone: {},
      sentimentByZone: {},
      guessAccuraciesByZone: {},
      photoStationIds: [],
      activePivot: null,
      quietMode: preset.accessibilityFlags.lowSensory,
      crewAlias: CREW_ALIASES[aliasIdx % CREW_ALIASES.length],
      googleSyncDiscardedNote: null,
    }));
  }, []);

  const updateInput = useCallback((patch: Partial<VisitorInput>) => {
    setState((prev) => {
      const nextInput = { ...prev.input, ...patch };
      const isMinorOrRehla = !nextInput.isAdult18Plus || nextInput.groupChip === "rehla";
      if (isMinorOrRehla) {
        nextInput.googleKeywords = [];
      }
      return {
        ...prev,
        input: nextInput,
        activePivot: null,
        googleSyncDiscardedNote: isMinorOrRehla ? null : prev.googleSyncDiscardedNote,
      };
    });
  }, []);

  const setVisitorName = useCallback((name: string) => {
    setState((prev) => ({ ...prev, visitorName: name.slice(0, 14) }));
  }, []);

  const setPersonalMirror = useCallback(
    (patch: { nationality?: NationalityId; career?: CareerId; hobby?: HobbyId }) => {
      setState((prev) => {
        const nextNat = patch.nationality ?? prev.nationality;
        const nextCar = patch.career ?? prev.career;
        const nextHob = patch.hobby ?? prev.hobby;
        const derivedTiles = deriveTileIdsFromMirror(
          nextNat,
          nextCar,
          nextHob,
          prev.input.isVisit2
        );
        return {
          ...prev,
          nationality: nextNat,
          career: nextCar,
          hobby: nextHob,
          input: {
            ...prev.input,
            selectedTileIds: derivedTiles,
          },
          activePivot: null,
        };
      });
    },
    []
  );

  const toggleTile = useCallback((tileId: string) => {
    setState((prev) => {
      const exists = prev.input.selectedTileIds.includes(tileId);
      const next = exists
        ? prev.input.selectedTileIds.filter((id) => id !== tileId)
        : [...prev.input.selectedTileIds.slice(-2), tileId];
      return {
        ...prev,
        input: { ...prev.input, selectedTileIds: next },
        activePivot: null,
      };
    });
  }, []);

  const toggleAccessibility = useCallback(
    (key: keyof VisitorInput["accessibilityFlags"]) => {
      setState((prev) => {
        const nextVal = !prev.input.accessibilityFlags[key];
        return {
          ...prev,
          input: {
            ...prev.input,
            accessibilityFlags: {
              ...prev.input.accessibilityFlags,
              [key]: nextVal,
            },
          },
          quietMode: key === "lowSensory" && nextVal ? true : prev.quietMode,
          activePivot: null,
        };
      });
    },
    []
  );

  const setViewMode = useCallback((mode: ViewMode) => {
    setState((prev) => ({ ...prev, viewMode: mode }));
  }, []);

  const continueAsGuest = useCallback(() => {
    setState((prev) => ({
      ...prev,
      authMode: "guest",
      googleEmail: null,
      googleSyncDiscardedNote: null,
    }));
  }, []);

  const signOutGoogle = useCallback(() => {
    setState((prev) => ({
      ...prev,
      authMode: "signed_out",
      googleEmail: null,
      googlePicture: null,
      googleSyncDiscardedNote: null,
      input: { ...prev.input, googleKeywords: [] },
    }));
  }, []);

  const applyRealGoogleSignIn = useCallback(
    (profile: { name: string; email: string; picture?: string; locale?: string }) => {
      const firstName =
        profile.name
          .trim()
          .split(/\s+/)[0]
          ?.replace(/[^A-Za-z\u0600-\u06FF]/g, "")
          .toUpperCase()
          .slice(0, 14) || "TRAVELER";
      const loc = (profile.locale ?? "").toLowerCase();
      const nat: NationalityId = loc.startsWith("zh")
        ? "chinese"
        : loc.startsWith("ja")
        ? "japanese"
        : loc.startsWith("ar")
        ? "egyptian"
        : loc.includes("us")
        ? "american"
        : "european";

      setState((prev) => {
        const derivedTiles = deriveTileIdsFromMirror(
          nat,
          prev.career,
          prev.hobby,
          prev.input.isVisit2
        );
        return {
          ...prev,
          authMode: "google",
          googleEmail: profile.email,
          googlePicture: profile.picture ?? null,
          visitorName: firstName,
          nationality: nat,
          input: {
            ...prev.input,
            selectedTileIds: derivedTiles,
            googleKeywords: [],
          },
          activePivot: null,
          googleSyncDiscardedNote: `Signed in via Google (${profile.email}) · Name inscribed on BARDY · Zero data stored on servers`,
        };
      });
    },
    []
  );

  const confirmTicketBooking = useCallback(
    (ticket: Omit<BookedTicket, "bookingCode" | "bookedAtIso">) => {
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const bookingCode = `GEM-2026-${randomDigits}`;
      setState((prev) => {
        const isEgyptianTicket = ticket.tier.startsWith("egyptian");
        const nextNat: NationalityId = isEgyptianTicket ? "egyptian" : prev.nationality;
        const nextGroup =
          ticket.quantity >= 3
            ? "family"
            : ticket.quantity === 2 && prev.input.groupChip === "solo"
            ? "couple"
            : prev.input.groupChip;
        const isEvening = ticket.entrySlot.includes("05:30 PM");
        const nextTiles = deriveTileIdsFromMirror(
          nextNat,
          prev.career,
          prev.hobby,
          prev.input.isVisit2
        );
        return {
          ...prev,
          nationality: nextNat,
          input: {
            ...prev.input,
            groupChip: nextGroup,
            timeBudgetMin: isEvening ? Math.min(prev.input.timeBudgetMin, 150) : prev.input.timeBudgetMin,
            selectedTileIds: nextTiles,
          },
          bookedTicket: {
            ...ticket,
            bookingCode,
            bookedAtIso: new Date().toISOString(),
          },
        };
      });
    },
    []
  );

  const clearTicketBooking = useCallback(() => {
    setState((prev) => ({
      ...prev,
      bookedTicket: null,
    }));
  }, []);

  const applyGoogleSyncProfile = useCallback((profileId: string) => {
    const profile = GOOGLE_SYNC_PROFILES.find((p) => p.id === profileId);
    if (!profile) return;
    setState((prev) => {
      if (!prev.input.isAdult18Plus || prev.input.groupChip === "rehla") {
        return prev;
      }
      const derivedTiles = deriveTileIdsFromMirror(
        profile.nationality,
        profile.career,
        profile.hobby,
        profile.isVisit2
      );
      return {
        ...prev,
        authMode: "google",
        googleEmail: `${profile.name.toLowerCase()}@gmail.com`,
        visitorName: profile.name,
        nationality: profile.nationality,
        career: profile.career,
        hobby: profile.hobby,
        input: {
          ...prev.input,
          groupChip: profile.groupChip,
          timeBudgetMin: profile.timeBudgetMin,
          isVisit2: profile.isVisit2,
          selectedTileIds: derivedTiles,
          googleKeywords: [...profile.keywords],
          accessibilityFlags: {
            ...prev.input.accessibilityFlags,
            stepFree: profile.stepFree ?? prev.input.accessibilityFlags.stepFree,
          },
        },
        activePivot: null,
        urgentNeedInjection: null,
        googleSyncDiscardedNote: profile.discardedSummary_en,
      };
    });
  }, []);

  const clearGoogleSyncNote = useCallback(() => {
    setState((prev) => ({ ...prev, googleSyncDiscardedNote: null }));
  }, []);

  const markPolished = useCallback((zoneId: string) => {
    setState((prev) =>
      prev.polishedZoneIds.includes(zoneId)
        ? prev
        : { ...prev, polishedZoneIds: [...prev.polishedZoneIds, zoneId] }
    );
  }, []);

  const completeStop = useCallback((zoneId: string) => {
    setState((prev) => {
      const nextCompleted = prev.completedZoneIds.includes(zoneId)
        ? prev.completedZoneIds
        : [...prev.completedZoneIds, zoneId];
      const nextHistory = prev.visit2HistoryZoneIds.includes(zoneId)
        ? prev.visit2HistoryZoneIds
        : [...prev.visit2HistoryZoneIds, zoneId];
      return {
        ...prev,
        completedZoneIds: nextCompleted,
        visit2HistoryZoneIds: nextHistory,
      };
    });
  }, []);

  const setVibeStamp = useCallback((zoneId: string, stampId: string) => {
    setState((prev) => ({
      ...prev,
      vibeStampsByZone: { ...prev.vibeStampsByZone, [zoneId]: stampId },
    }));
  }, []);

  const setZoneSentiment = useCallback((zoneId: string, sentiment: ZoneSentiment) => {
    setState((prev) => {
      const next = { ...prev.sentimentByZone };
      if (next[zoneId] === sentiment) {
        delete next[zoneId];
        return { ...prev, sentimentByZone: next };
      }
      next[zoneId] = sentiment;

      // Dynamic Zero-AI Rerouting: adapt remaining stops based on what they loved or disliked
      const isCave = zoneId.startsWith("CAVE");
      const isRoyal = zoneId === "Z02" || zoneId === "Z08" || zoneId === "Z03";
      const isEngineering = zoneId === "Z01" || zoneId === "Z09";

      let nextTiles = [...prev.input.selectedTileIds];
      if (sentiment === "liked") {
        const boostTile = isCave
          ? "hidden_caves"
          : isEngineering
          ? "engineering"
          : isRoyal
          ? "royal_gold"
          : "deep_history";
        nextTiles = Array.from(new Set([boostTile, ...nextTiles])).slice(0, 3);
      } else {
        // Disliked: shift toward a contrasting vibe using canonical DOORWAY_TILES IDs
        const contrastTile = isRoyal
          ? "hidden_caves"
          : isCave
          ? "royal_gold"
          : "calm_gardens";
        nextTiles = [contrastTile, "engineering"];
      }

      return {
        ...prev,
        sentimentByZone: next,
        input: {
          ...prev.input,
          selectedTileIds: nextTiles,
        },
        activePivot: null,
      };
    });
  }, []);

  const recordGuess = useCallback((zoneId: string, accuracyPct: number) => {
    setState((prev) => ({
      ...prev,
      guessAccuraciesByZone: {
        ...prev.guessAccuraciesByZone,
        [zoneId]: Math.round(accuracyPct),
      },
    }));
  }, []);

  const togglePhotoSnap = useCallback((zoneId: string) => {
    setState((prev) => {
      const exists = prev.photoStationIds.includes(zoneId);
      return {
        ...prev,
        photoStationIds: exists
          ? prev.photoStationIds.filter((id) => id !== zoneId)
          : [...prev.photoStationIds, zoneId],
      };
    });
  }, []);

  const triggerPivot = useCallback(
    (
      pivot: PivotType | null,
      currentZoneId?: string,
      currentStopIdx?: number
    ): FastestNeedReliefResult | null => {
      let reliefResult: FastestNeedReliefResult | null = null;
      if (pivot && currentZoneId) {
        reliefResult = findFastestNeedRelief(
          currentZoneId,
          pivot,
          state.input.accessibilityFlags.stepFree
        );
      }
      setState((prev) => {
        if (pivot) {
          applyLivePivot(plan, prev.input, prev.completedZoneIds, pivot, prev.crowdOverrides);
        }
        return {
          ...prev,
          activePivot: pivot,
          urgentNeedInjection:
            pivot && reliefResult && typeof currentStopIdx === "number"
              ? { afterIdx: currentStopIdx, relief: reliefResult }
              : null,
        };
      });
      return reliefResult;
    },
    [plan, state.input.accessibilityFlags.stepFree]
  );

  const toggleQuietMode = useCallback(() => {
    setState((prev) => ({ ...prev, quietMode: !prev.quietMode }));
  }, []);

  const toggleLargeText = useCallback(() => {
    setState((prev) => ({ ...prev, largeText: !prev.largeText }));
  }, []);

  const startVisit2 = useCallback(() => {
    setState((prev) => {
      const walkedIds =
        prev.completedZoneIds.length > 0
          ? prev.completedZoneIds
          : plan.stops.map((s) => s.zoneId);
      const seen = Array.from(new Set([...prev.visit2HistoryZoneIds, ...walkedIds]));
      return {
        ...prev,
        input: {
          ...prev.input,
          isVisit2: true,
          visitedZoneIds: seen,
          selectedTileIds: ["hidden_caves", "engineering"],
          googleKeywords: [],
        },
        completedZoneIds: [],
        polishedZoneIds: [],
        vibeStampsByZone: {},
        sentimentByZone: {},
        guessAccuraciesByZone: {},
        photoStationIds: [],
        activePivot: null,
        googleSyncDiscardedNote: null,
        visit2HistoryZoneIds: seen,
      };
    });
  }, [plan.stops]);

  const resetSession = useCallback(() => {
    setState(makeInitialState());
  }, []);

  return (
    <BardyContext.Provider
      value={{
        state,
        plan,
        artifactMatch,
        signature,
        crewScore,
        hydrated,
        setViewMode,
        continueAsGuest,
        signOutGoogle,
        applyRealGoogleSignIn,
        confirmTicketBooking,
        clearTicketBooking,
        applyPreset,
        updateInput,
        setVisitorName,
        setPersonalMirror,
        toggleTile,
        toggleAccessibility,
        applyGoogleSyncProfile,
        clearGoogleSyncNote,
        markPolished,
        completeStop,
        setVibeStamp,
        setZoneSentiment,
        recordGuess,
        togglePhotoSnap,
        triggerPivot,
        toggleQuietMode,
        toggleLargeText,
        startVisit2,
        resetSession,
      }}
    >
      {children}
    </BardyContext.Provider>
  );
}

export function useBardySession(): BardyContextValue {
  const ctx = useContext(BardyContext);
  if (!ctx) {
    throw new Error("useBardySession must be used inside BardyProvider");
  }
  return ctx;
}


export { downloadWrappedPapyrusPng } from "./papyrusPrintPng";
