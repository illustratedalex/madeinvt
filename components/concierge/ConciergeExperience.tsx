"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ConciergeResults } from "@/components/concierge/ConciergeResults";
import { ConciergeWizard } from "@/components/concierge/ConciergeWizard";
import type {
  ConciergeMood,
  ConciergeRadius,
  ConciergeTimeAvailable,
  ConciergeTravelStyle,
  ConciergeTrip,
} from "@/types/Concierge";

type Option<T extends string> = {
  value: T;
  label: string;
};

function isValidOption<T extends string>(value: string | null, options: Array<{ value: T }>): value is T {
  return Boolean(value && options.some((option) => option.value === value));
}

function buildHref(base: Record<string, string | undefined>, updates: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  const merged = { ...base, ...updates };
  Object.entries(merged).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });
  const query = params.toString();
  const basePath = query ? `/concierge?${query}` : "/concierge";
  return `${basePath}#concierge-wizard`;
}

export function ConciergeExperience({
  moodOptions,
  timeOptions,
  styleOptions,
  radiusOptions,
  aiConciergeEnabled,
}: {
  moodOptions: Option<ConciergeMood>[];
  timeOptions: Option<ConciergeTimeAvailable>[];
  styleOptions: Option<ConciergeTravelStyle>[];
  radiusOptions: Option<ConciergeRadius>[];
  aiConciergeEnabled: boolean;
}) {
  const searchParams = useSearchParams();
  const selectedMood = isValidOption(searchParams.get("mood"), moodOptions) ? searchParams.get("mood") as ConciergeMood : undefined;
  const selectedTime = isValidOption(searchParams.get("time"), timeOptions) ? searchParams.get("time") as ConciergeTimeAvailable : undefined;
  const selectedStyle = isValidOption(searchParams.get("style"), styleOptions) ? searchParams.get("style") as ConciergeTravelStyle : undefined;
  const selectedRadius = isValidOption(searchParams.get("radius"), radiusOptions) ? searchParams.get("radius") as ConciergeRadius : undefined;
  const shouldGenerate = searchParams.get("generate") === "1";

  const currentParams: Record<string, string | undefined> = {
    mood: selectedMood,
    time: selectedTime,
    style: selectedStyle,
    radius: selectedRadius,
  };

  const allInputsSelected = Boolean(selectedMood && selectedTime && selectedStyle && selectedRadius);
  const [result, setResult] = useState<{ key: string; trip: ConciergeTrip | null; error: string | null } | null>(null);
  const requestKey = useMemo(
    () => [selectedMood, selectedTime, selectedStyle, selectedRadius, shouldGenerate ? "1" : "0"].join(":"),
    [selectedMood, selectedTime, selectedStyle, selectedRadius, shouldGenerate],
  );
  const canGenerate = Boolean(shouldGenerate && allInputsSelected && selectedMood && selectedTime && selectedStyle && selectedRadius);
  const trip = canGenerate && result?.key === requestKey ? result.trip : null;
  const tripError = canGenerate && result?.key === requestKey ? result.error : null;

  useEffect(() => {
    if (!canGenerate || !selectedMood || !selectedTime || !selectedStyle || !selectedRadius) {
      return;
    }

    let cancelled = false;
    const params = new URLSearchParams({
      mood: selectedMood,
      time: selectedTime,
      style: selectedStyle,
      radius: selectedRadius,
    });

    void fetch(`/api/concierge/trip?${params.toString()}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to generate a Maker Finder plan.");
        }
        return response.json() as Promise<{ trip: ConciergeTrip | null }>;
      })
      .then((payload) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            trip: payload.trip,
            error: payload.trip ? null : "Unable to generate a Maker Finder plan.",
          });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            trip: null,
            error: error instanceof Error ? error.message : "Unable to generate a Maker Finder plan.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [canGenerate, requestKey, selectedMood, selectedRadius, selectedStyle, selectedTime]);

  return (
    <>
      <section id="concierge-wizard">
        <ConciergeWizard
          selectedMood={selectedMood}
          selectedTime={selectedTime}
          selectedStyle={selectedStyle}
          selectedRadius={selectedRadius}
          moodOptions={moodOptions}
          timeOptions={timeOptions}
          styleOptions={styleOptions}
          radiusOptions={radiusOptions}
          buildHref={(updates) => buildHref(currentParams, updates)}
          allInputsSelected={allInputsSelected}
        />
      </section>

      {tripError ? <p className="text-sm text-slate-600">{tripError}</p> : null}
      {trip ? <ConciergeResults trip={trip} aiConciergeEnabled={aiConciergeEnabled} /> : null}
    </>
  );
}
