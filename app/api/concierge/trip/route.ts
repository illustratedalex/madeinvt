import { NextResponse } from "next/server";
import {
  conciergeMoodOptions,
  conciergeRadiusOptions,
  conciergeTimeOptions,
  conciergeTravelStyleOptions,
  generateConciergeTrip,
} from "@/lib/concierge/ConciergeService";
import type {
  ConciergeMood,
  ConciergeRadius,
  ConciergeTimeAvailable,
  ConciergeTravelStyle,
} from "@/types/Concierge";

function isValidOption<T extends string>(value: string | null, options: Array<{ value: T }>): value is T {
  return Boolean(value && options.some((option) => option.value === value));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mood = searchParams.get("mood");
  const time = searchParams.get("time");
  const style = searchParams.get("style");
  const radius = searchParams.get("radius");

  if (
    !isValidOption(mood, conciergeMoodOptions) ||
    !isValidOption(time, conciergeTimeOptions) ||
    !isValidOption(style, conciergeTravelStyleOptions) ||
    !isValidOption(radius, conciergeRadiusOptions)
  ) {
    return NextResponse.json({ error: "Select mood, time, discovery style, and radius first." }, { status: 400 });
  }

  const trip = await generateConciergeTrip({
    mood: mood as ConciergeMood,
    timeAvailable: time as ConciergeTimeAvailable,
    travelStyle: style as ConciergeTravelStyle,
    radius: radius as ConciergeRadius,
  });

  return NextResponse.json({ trip });
}
