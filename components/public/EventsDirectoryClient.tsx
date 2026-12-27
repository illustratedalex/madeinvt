"use client";

import { useSearchParams } from "next/navigation";
import { EventsDirectory } from "@/components/public/EventsDirectory";
import type { Event } from "@/types/Event";

export function EventsDirectoryClient({ events }: { events: Event[] }) {
  const searchParams = useSearchParams();
  return (
    <EventsDirectory
      events={events}
      q={searchParams.get("q") ?? undefined}
      type={searchParams.get("type") ?? undefined}
      town={searchParams.get("town") ?? undefined}
    />
  );
}
