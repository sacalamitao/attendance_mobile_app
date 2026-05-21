import React from "react";

import type { EventItem } from "../store/eventsSlice";
import { EVENT_FILTERS, EventFilter, getEventFilter, getEventTimestamp } from "../utils/eventFilters";

interface UseFilteredEventsArgs {
  activeFilter: EventFilter;
  events: EventItem[];
  hasSelectedFilter: boolean;
  query: string;
  setActiveFilter: (filter: EventFilter) => void;
}

export function useFilteredEvents({
  activeFilter,
  events,
  hasSelectedFilter,
  query,
  setActiveFilter,
}: UseFilteredEventsArgs) {
  const searchedEvents = React.useMemo(() => {
    const searchQuery = query.trim().toLowerCase();

    return events
      .filter((event) => {
        if (!searchQuery) return true;
        return `${event.title} ${event.location ?? ""} ${event.description ?? ""}`.toLowerCase().includes(searchQuery);
      })
      .sort((firstEvent, secondEvent) => getEventTimestamp(firstEvent) - getEventTimestamp(secondEvent));
  }, [events, query]);

  const eventCounts = React.useMemo(() => {
    return searchedEvents.reduce<Record<EventFilter, number>>(
      (counts, event) => {
        counts[getEventFilter(event)] += 1;
        return counts;
      },
      { Upcoming: 0, Ongoing: 0, Closed: 0 }
    );
  }, [searchedEvents]);

  React.useEffect(() => {
    if (hasSelectedFilter || searchedEvents.length === 0 || eventCounts[activeFilter] > 0) {
      return;
    }

    const firstAvailableFilter = EVENT_FILTERS.find((filter) => eventCounts[filter] > 0);
    if (firstAvailableFilter) {
      setActiveFilter(firstAvailableFilter);
    }
  }, [activeFilter, eventCounts, hasSelectedFilter, searchedEvents.length, setActiveFilter]);

  const visibleEvents = React.useMemo(() => {
    return searchedEvents.filter((event) => getEventFilter(event) === activeFilter);
  }, [activeFilter, searchedEvents]);

  const searchSuggestions = React.useMemo(() => {
    const searchQuery = query.trim().toLowerCase();
    const baseEvents = searchQuery
      ? events.filter((event) =>
          `${event.title} ${event.location ?? ""} ${event.description ?? ""}`.toLowerCase().includes(searchQuery)
        )
      : events;

    return baseEvents
      .slice()
      .sort((firstEvent, secondEvent) => getEventTimestamp(firstEvent) - getEventTimestamp(secondEvent))
      .slice(0, 4);
  }, [events, query]);

  return {
    eventCounts,
    searchSuggestions,
    visibleEvents,
  };
}
