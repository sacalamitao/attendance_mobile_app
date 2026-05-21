import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { EVENT_FILTERS, EventFilter } from "../utils/eventFilters";

interface EventFiltersProps {
  activeFilter: EventFilter;
  eventCounts: Record<EventFilter, number>;
  onSelectFilter: (filter: EventFilter) => void;
}

export function EventFilters({ activeFilter, eventCounts, onSelectFilter }: EventFiltersProps) {
  return (
    <View style={styles.filterBar}>
      {EVENT_FILTERS.map((filter) => {
        const active = activeFilter === filter;
        return (
          <Pressable
            key={filter}
            onPress={() => onSelectFilter(filter)}
            style={[styles.filterTab, active && styles.filterTabActive]}
          >
            <Text style={[styles.filterText, active && styles.filterTextActive]}>
              {filter}
              {eventCounts[filter] > 0 ? ` ${eventCounts[filter]}` : ""}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  filterBar: {
    minHeight: 42,
    borderRadius: 10,
    backgroundColor: "#15131E",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.04)",
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
    marginTop: 12,
  },
  filterTab: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  filterTabActive: {
    backgroundColor: "#302E45",
  },
  filterText: {
    color: "#A8A2B7",
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
  },
  filterTextActive: {
    color: "#DAD5FF",
  },
});
