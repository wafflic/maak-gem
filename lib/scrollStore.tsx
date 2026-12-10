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
  JURY_SCENARIOS,
  type CareerId,
  type HobbyId,
  type NationalityId,
} from "./personalBridges";
import { CREW_COLORS, pickAssignedKingsForRoute } from "./assignedKings";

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

export interface CrewMemberState {
  id: string;
  name: string;
  color: string;
  assignedKingId: string;
  selfieZoneId: string | null;
  selfieDataUrl: string | null;
  verifiedAtMs: number | null;
}

export interface ScheduledUberRide {
  bookingRef: string;
  direction: "to_gem" | "from_gem";
  placeLabel: string;
  dateLabel: string;
  pickupTime: string;
  estimatedFareEgp: string;
  estimatedFareUsd: string;
  estimatedDuration: string;
  uberReserveUrl: string;
  scheduledAtIso: string;
}

export interface CrewZoneRoundResult {
  picksByMemberId: Record<string, number>;
  winnerMemberId: string | null;
  bestAccuracyPct: number;
}

export interface BardySessionState {
  input: VisitorInput;
  viewMode: ViewMode;
  authMode: AuthMode;
  googleEmail: string | null;
  googlePicture: string | null;
  bookedTicket: BookedTicket | null;
  scheduledArrivalUber: ScheduledUberRide | null;
  scheduledReturnUber: ScheduledUberRide | null;
  visitorName: string;
  nationality: NationalityId;
  career: CareerId;
  hobby: HobbyId;
  completedZoneIds: string[];
  polishedZoneIds: string[];
  stampedStationCodes: string[];
  crewMembers: CrewMemberState[];
  crewGameResultsByZone: Record<string, CrewZoneRoundResult>;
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

function makeDefaultCrew(visitorName: string, routeZoneIds: string[] = ["Z01", "Z02", "Z03", "Z09"]): CrewMemberState[] {
  const kings = pickAssignedKingsForRoute(routeZoneIds, 1, { career: "engineer", nationality: "european" });
  return [
    {
      id: "crew-1",
      name: visitorName.trim() || "SARAH",
      color: CREW_COLORS[0],
      assignedKingId: kings[0]?.id ?? "khufu",
      selfieZoneId: null,
      selfieDataUrl: null,
      verifiedAtMs: null,
    },
  ];
}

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
    scheduledArrivalUber: null,
    scheduledReturnUber: null,
    visitorName: "SARAH",
    nationality: "european",
    career: "engineer",
    hobby: "photography",
    completedZoneIds: [],
    polishedZoneIds: [],
    stampedStationCodes: [],
    crewMembers: makeDefaultCrew("SARAH"),
    crewGameResultsByZone: {},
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
  confirmTicketBooking: (
    ticket: Omit<BookedTicket, "bookingCode" | "bookedAtIso">
  ) => void;
  clearTicketBooking: () => void;
  scheduleUberRide: (
    ride: Omit<ScheduledUberRide, "bookingRef" | "scheduledAtIso">
  ) => void;
  cancelScheduledUber: (direction: "to_gem" | "from_gem") => void;
  updateInput: (patch: Partial<VisitorInput>) => void;
  setVisitorName: (name: string) => void;
  setPersonalMirror: (patch: {
    nationality?: NationalityId;
    career?: CareerId;
    hobby?: HobbyId;
  }) => void;
  toggleAccessibility: (key: keyof VisitorInput["accessibilityFlags"]) => void;
  applyGoogleSyncProfile: (profileId: string) => void;
  applyJuryScenario: (scenarioId: string) => void;
  clearGoogleSyncNote: () => void;
  markPolished: (zoneId: string) => void;
  toggleStationStamp: (stationCode: string) => void;
  setCrewMembers: (members: CrewMemberState[]) => void;
  recordCrewRound: (zoneId: string, picksByMemberId: Record<string, number>) => void;
  recordKingSelfie: (memberId: string, zoneId: string, selfieDataUrl: string) => void;
  completeStop: (zoneId: string) => void;
  replanRemaining: (walkedZoneIds: string[], patch: Partial<VisitorInput>) => void;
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
            stampedStationCodes: Array.isArray(parsed.stampedStationCodes)
              ? parsed.stampedStationCodes
              : prev.stampedStationCodes,
            crewMembers:
              Array.isArray(parsed.crewMembers) && parsed.crewMembers.length > 0
                ? parsed.crewMembers
                : prev.crewMembers,
            crewGameResultsByZone:
              parsed.crewGameResultsByZone && typeof parsed.crewGameResultsByZone === "object"
                ? parsed.crewGameResultsByZone
                : prev.crewGameResultsByZone,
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
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
      } catch {
        // If selfie thumbnails exceed storage quota, persist metadata without data URLs
        const slim: BardySessionState = {
          ...sanitized,
          crewMembers: sanitized.crewMembers.map((m) => ({ ...m, selfieDataUrl: null })),
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
      }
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
        ageBracket: state.input.ageBracket,
      }),
    [
      state.input.ageBracket,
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

  const basePlan = useMemo(
    () =>
      solveBardyJourney(
        state.input,
        effectiveCrowdOverrides,
        state.activePivot,
        state.completedZoneIds,
        artifactMatch.zoneAffinities
      ),
    [
      state.input,
      effectiveCrowdOverrides,
      state.activePivot,
      state.completedZoneIds,
      artifactMatch.zoneAffinities,
    ]
  );

  // Stage E2: Hard Fastest-Next-Stop Need Interrupt — immediately splice nearest relief node at stops[afterIdx + 1]
  const plan = useMemo(() => {
    const inj = state.urgentNeedInjection;
    if (!inj) return basePlan;
    const { afterIdx, relief } = inj;
    const stops = [...basePlan.stops];
    const clampedAfterIdx = Math.min(afterIdx, Math.max(0, stops.length - 1));
    const currentZone = stops[clampedAfterIdx]?.zoneId ?? "GATE2";
    // If current stop is already the relief zone, avoid duplicating it
    if (currentZone === relief.zoneId) return basePlan;
    // Remove any duplicate of relief.zoneId anywhere else in the route so it moves cleanly to NEXT STOP
    let insertIdx = clampedAfterIdx + 1;
    const existingIdx = stops.findIndex((s) => s.zoneId === relief.zoneId);
    if (existingIdx !== -1) {
      stops.splice(existingIdx, 1);
      if (existingIdx <= clampedAfterIdx) {
        insertIdx = Math.max(1, insertIdx - 1);
      }
    }
    const safeInsertAt = Math.min(stops.length, Math.max(1, insertIdx));
    const meta = SCENIC_ZONE_META[relief.zoneId];
    const injectedStop = {
      zoneId: relief.zoneId,
      arrivalMin: 0,
      dwellMin: Math.min(18, meta?.defaultDwellMin ?? 15),
      walkFromPrevMin: relief.walkMin,
      scenic: meta?.scenic ?? { awe: 0.4, calm: 0.9, intimacy: 0.7, contrast: 0.5 },
      utilityScore: 1.0,
      isRestBreak: relief.zoneId === "COMM" || relief.zoneId === "GARDENS",
      isRareGem: relief.zoneId.startsWith("CAVE_") || relief.zoneId === "Z09",
      routeToHere: null,
    };
    stops.splice(safeInsertAt, 0, injectedStop);

    let prevNode = "GATE2";
    let clockMin = 0;
    let totalWalkMin = 0;
    let totalDwellMin = 0;
    const recomputedStops = stops.map((s) => {
      const routeToHere = findScenicRoute(prevNode, s.zoneId, basePlan.classification.routingWeights);
      const walkFromPrevMin = routeToHere?.totalMinutes ?? s.walkFromPrevMin;
      clockMin += walkFromPrevMin;
      const arrivalMin = clockMin;
      clockMin += s.dwellMin;
      totalWalkMin += walkFromPrevMin;
      totalDwellMin += s.dwellMin;
      prevNode = s.zoneId;
      return {
        ...s,
        arrivalMin,
        walkFromPrevMin,
        routeToHere,
      };
    });
    const exitRouteToGate2 = findScenicRoute(prevNode, "GATE2", basePlan.classification.routingWeights);

    return {
      ...basePlan,
      stops: recomputedStops,
      totalWalkMin,
      totalDwellMin,
      exitRouteToGate2,
    };
  }, [basePlan, state.urgentNeedInjection]);

  const crewScore = useMemo(() => {
    const accs = Object.values(state.guessAccuraciesByZone);
    const selfiesVerified = state.crewMembers.filter((m) => m.selfieZoneId !== null).length;
    if (accs.length === 0 && selfiesVerified === 0) {
      return {
        total: 0,
        eyePts: 0,
        hiddenPts: 0,
        pacePts: 0,
        percentileTop: 100,
      };
    }
    const walked =
      state.completedZoneIds.length > 0
        ? state.completedZoneIds
        : plan.stops.map((s) => s.zoneId);
    const tookRest = walked.includes("COMM") || walked.includes("GARDENS");
    const base = computeCrewScore(accs, walked, tookRest);
    const selfieBonus = selfiesVerified * 300;
    const total = Math.min(1000, (accs.length > 0 ? base.total : 0) + selfieBonus);
    return {
      ...base,
      total,
    };
  }, [state.guessAccuraciesByZone, state.crewMembers, state.completedZoneIds, plan.stops]);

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
        urgentNeedInjection: null,
        googleSyncDiscardedNote: isMinorOrRehla ? null : prev.googleSyncDiscardedNote,
      };
    });
  }, []);

  const setVisitorName = useCallback((name: string) => {
    const trimmed = name.slice(0, 14);
    setState((prev) => ({
      ...prev,
      visitorName: trimmed,
      crewMembers: prev.crewMembers.map((m, idx) =>
        idx === 0 ? { ...m, name: trimmed.trim() || "TRAVELER" } : m
      ),
    }));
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
          urgentNeedInjection: null,
        };
      });
    },
    []
  );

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
          urgentNeedInjection: null,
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

  const scheduleUberRide = useCallback(
    (ride: Omit<ScheduledUberRide, "bookingRef" | "scheduledAtIso">) => {
      const code = Math.floor(1000 + Math.random() * 9000);
      const nextRide: ScheduledUberRide = {
        ...ride,
        bookingRef: `UBR-GEM-${code}`,
        scheduledAtIso: new Date().toISOString(),
      };
      setState((prev) =>
        ride.direction === "to_gem"
          ? { ...prev, scheduledArrivalUber: nextRide }
          : { ...prev, scheduledReturnUber: nextRide }
      );
    },
    []
  );

  const cancelScheduledUber = useCallback((direction: "to_gem" | "from_gem") => {
    setState((prev) =>
      direction === "to_gem"
        ? { ...prev, scheduledArrivalUber: null }
        : { ...prev, scheduledReturnUber: null }
    );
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
      const nextCrew = prev.crewMembers.map((m, idx) =>
        idx === 0
          ? {
              ...m,
              name: profile.name,
              assignedKingId:
                profile.career === "engineer"
                  ? "khufu"
                  : profile.career === "doctor"
                  ? "hatshepsut"
                  : m.assignedKingId,
            }
          : idx === 1 && profile.name === "KENJI"
          ? { ...m, name: "Mom Fumiko", assignedKingId: "hatshepsut" }
          : m
      );
      return {
        ...prev,
        authMode: "google",
        googleEmail: `${profile.name.toLowerCase()}@gmail.com`,
        visitorName: profile.name,
        crewMembers: nextCrew,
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

  // Jury demo: replace the whole profile with one of the 4 problem-statement visitors (fresh walk)
  const applyJuryScenario = useCallback((scenarioId: string) => {
    const sc = JURY_SCENARIOS.find((s) => s.id === scenarioId);
    if (!sc) return;
    setState((prev) => ({
      ...prev,
      visitorName: sc.name,
      crewMembers: prev.crewMembers.map((m, idx) => (idx === 0 ? { ...m, name: sc.name } : m)),
      nationality: sc.nationality,
      career: sc.career,
      hobby: sc.hobby,
      input: {
        ...prev.input,
        groupChip: sc.groupChip,
        isAdult18Plus: true,
        timeBudgetMin: sc.timeBudgetMin,
        selectedTileIds: [...sc.selectedTileIds],
        ageBracket: sc.ageBracket,
        vibeFocus: sc.vibeFocus,
        addedZoneIds: [...sc.addedZoneIds],
        minutesLeft: null,
        isVisit2: false,
        visitedZoneIds: [],
        googleKeywords: [],
        accessibilityFlags: { stepFree: false, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: false },
      },
      completedZoneIds: [],
      sentimentByZone: {},
      activePivot: null,
      urgentNeedInjection: null,
    }));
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

  const toggleStationStamp = useCallback((stationCode: string) => {
    setState((prev) => {
      const exists = prev.stampedStationCodes.includes(stationCode);
      return {
        ...prev,
        stampedStationCodes: exists
          ? prev.stampedStationCodes.filter((c) => c !== stationCode)
          : [...prev.stampedStationCodes, stationCode],
      };
    });
  }, []);

  const setCrewMembers = useCallback((members: CrewMemberState[]) => {
    setState((prev) => ({
      ...prev,
      crewMembers: members.slice(0, 4),
    }));
  }, []);

  const recordCrewRound = useCallback(
    (zoneId: string, picksByMemberId: Record<string, number>) => {
      setState((prev) => {
        const entries = Object.entries(picksByMemberId);
        if (entries.length === 0) return prev;
        let winnerMemberId: string | null = null;
        let bestAccuracyPct = -1;
        for (const [mid, acc] of entries) {
          if (acc > bestAccuracyPct) {
            bestAccuracyPct = acc;
            winnerMemberId = mid;
          }
        }
        const avgAcc = Math.round(
          entries.reduce((sum, [, a]) => sum + a, 0) / entries.length
        );
        return {
          ...prev,
          crewGameResultsByZone: {
            ...prev.crewGameResultsByZone,
            [zoneId]: {
              picksByMemberId,
              winnerMemberId,
              bestAccuracyPct,
            },
          },
          guessAccuraciesByZone: {
            ...prev.guessAccuraciesByZone,
            [zoneId]: avgAcc,
          },
        };
      });
    },
    []
  );

  const recordKingSelfie = useCallback(
    (memberId: string, zoneId: string, selfieDataUrl: string) => {
      setState((prev) => ({
        ...prev,
        crewMembers: prev.crewMembers.map((m) =>
          m.id === memberId
            ? {
                ...m,
                selfieZoneId: zoneId,
                selfieDataUrl,
                verifiedAtMs: Date.now(),
              }
            : m
        ),
      }));
    },
    []
  );

  // Mid-visit replan: lock walked stops, change time/vibe, and move a booked return Uber to the new exit time
  const replanRemaining = useCallback(
    (walkedZoneIds: string[], patch: Partial<VisitorInput>) => {
      setState((prev) => {
        const add = (list: string[]) =>
          Array.from(new Set([...list, ...walkedZoneIds]));
        let scheduledReturnUber = prev.scheduledReturnUber;
        if (scheduledReturnUber && typeof patch.minutesLeft === "number") {
          const at = new Date(Date.now() + patch.minutesLeft * 60000);
          const h = at.getHours();
          const pickupTime = `${h % 12 === 0 ? 12 : h % 12}:${String(at.getMinutes()).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
          scheduledReturnUber = { ...scheduledReturnUber, pickupTime };
        }
        return {
          ...prev,
          completedZoneIds: add(prev.completedZoneIds),
          visit2HistoryZoneIds: add(prev.visit2HistoryZoneIds),
          input: { ...prev.input, ...patch },
          activePivot: null,
          urgentNeedInjection: null,
          scheduledReturnUber,
        };
      });
    },
    []
  );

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
        urgentNeedInjection: null,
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
        const dislikedZones = Object.entries(state.sentimentByZone)
          .filter(([, v]) => v === "disliked")
          .map(([k]) => k);
        reliefResult = findFastestNeedRelief(
          currentZoneId,
          pivot,
          state.input.accessibilityFlags.stepFree,
          [...state.completedZoneIds, ...dislikedZones]
        );
      }
      setState((prev) => ({
        ...prev,
        activePivot: pivot,
        urgentNeedInjection:
          pivot && reliefResult && typeof currentStopIdx === "number"
            ? { afterIdx: currentStopIdx, relief: reliefResult }
            : null,
      }));
      return reliefResult;
    },
    [
      state.input.accessibilityFlags.stepFree,
      state.completedZoneIds,
      state.sentimentByZone,
    ]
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
          minutesLeft: null,
          vibeFocus: null,
          addedZoneIds: [],
        },
        completedZoneIds: [],
        polishedZoneIds: [],
        vibeStampsByZone: {},
        sentimentByZone: {},
        guessAccuraciesByZone: {},
        photoStationIds: [],
        activePivot: null,
        urgentNeedInjection: null,
        googleSyncDiscardedNote: null,
        visit2HistoryZoneIds: seen,
      };
    });
  }, [plan.stops]);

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
        confirmTicketBooking,
        clearTicketBooking,
        scheduleUberRide,
        cancelScheduledUber,
        updateInput,
        setVisitorName,
        setPersonalMirror,
        toggleAccessibility,
        applyGoogleSyncProfile,
        applyJuryScenario,
        clearGoogleSyncNote,
        markPolished,
        toggleStationStamp,
        setCrewMembers,
        recordCrewRound,
        recordKingSelfie,
        completeStop,
        replanRemaining,
        setVibeStamp,
        setZoneSentiment,
        recordGuess,
        togglePhotoSnap,
        triggerPivot,
        toggleQuietMode,
        toggleLargeText,
        startVisit2,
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
