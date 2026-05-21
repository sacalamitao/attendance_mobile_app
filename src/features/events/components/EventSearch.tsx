import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import type { EventItem } from "../store/eventsSlice";
import { getEventSuggestionLabel } from "../utils/eventDate";
import { EVENT_FILTERS, EventFilter, getEventFilter } from "../utils/eventFilters";

interface EventSearchProps {
  eventCounts: Record<EventFilter, number>;
  onSelectEvent: (event: EventItem) => void;
  onSelectFilter: (filter: EventFilter) => void;
  query: string;
  searchFocused: boolean;
  searchSuggestions: EventItem[];
  setQuery: (query: string) => void;
  setSearchFocused: (focused: boolean) => void;
  totalEvents: number;
}

export function EventSearch({
  eventCounts,
  onSelectEvent,
  onSelectFilter,
  query,
  searchFocused,
  searchSuggestions,
  setQuery,
  setSearchFocused,
  totalEvents,
}: EventSearchProps) {
  const showSearchSuggestions = searchFocused && (searchSuggestions.length > 0 || totalEvents > 0);

  return (
    <>
      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={20} color="#8E899E" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onFocus={() => setSearchFocused(true)}
          placeholder="Search events..."
          placeholderTextColor="#777287"
          style={styles.searchInput}
        />
        {query.trim() ? (
          <Pressable onPress={() => setQuery("")} hitSlop={8}>
            <MaterialIcons name="close" size={18} color="#8E899E" />
          </Pressable>
        ) : null}
      </View>

      {showSearchSuggestions ? (
        <View style={styles.searchSuggestions}>
          <View style={styles.suggestionHeader}>
            <Text style={styles.suggestionTitle}>Suggestions</Text>
            <Pressable onPress={() => setSearchFocused(false)}>
              <Text style={styles.suggestionDismiss}>DONE</Text>
            </Pressable>
          </View>

          <View style={styles.suggestionChipsRow}>
            {EVENT_FILTERS.filter((filter) => eventCounts[filter] > 0).map((filter) => (
              <Pressable key={filter} onPress={() => onSelectFilter(filter)} style={styles.suggestionChip}>
                <Text style={styles.suggestionChipText}>
                  {filter} {eventCounts[filter]}
                </Text>
              </Pressable>
            ))}
          </View>

          {searchSuggestions.map((event) => (
            <Pressable key={event.id} onPress={() => onSelectEvent(event)} style={styles.suggestionItem}>
              <View style={styles.suggestionIcon}>
                <MaterialIcons name="event" size={16} color="#C9C2FF" />
              </View>
              <View style={styles.suggestionCopy}>
                <Text numberOfLines={1} style={styles.suggestionItemTitle}>
                  {event.title}
                </Text>
                <Text numberOfLines={1} style={styles.suggestionItemMeta}>
                  {event.location ?? event.description ?? getEventSuggestionLabel(event)}
                </Text>
              </View>
              <Text style={styles.suggestionItemStatus}>{getEventFilter(event)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    height: 54,
    borderRadius: 10,
    backgroundColor: "#1D1B27",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.04)",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    marginTop: 22,
  },
  searchInput: {
    flex: 1,
    color: "#F2EEF9",
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    paddingVertical: 0,
  },
  searchSuggestions: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#171520",
    padding: 12,
    marginTop: 10,
    gap: 10,
  },
  suggestionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  suggestionTitle: {
    color: "#D9D4E6",
    fontFamily: fontFamily.extraBold,
    fontSize: 12,
  },
  suggestionDismiss: {
    color: "#8F8BFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
  },
  suggestionChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  suggestionChip: {
    minHeight: 26,
    borderRadius: 13,
    backgroundColor: "rgba(124,120,255,0.14)",
    borderWidth: 1,
    borderColor: "rgba(124,120,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  suggestionChipText: {
    color: "#C9C2FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
  },
  suggestionItem: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.035)",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 10,
  },
  suggestionIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: "rgba(124,120,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  suggestionCopy: {
    flex: 1,
  },
  suggestionItemTitle: {
    color: "#EEEAF6",
    fontFamily: fontFamily.extraBold,
    fontSize: 12,
  },
  suggestionItemMeta: {
    color: "#928D9F",
    fontFamily: fontFamily.semibold,
    fontSize: 10,
    marginTop: 2,
  },
  suggestionItemStatus: {
    color: "#8F8BFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
  },
});
