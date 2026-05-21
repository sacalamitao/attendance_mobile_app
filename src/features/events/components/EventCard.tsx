import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import type { EventItem } from "../store/eventsSlice";
import { formatEventDate, formatEventTime } from "../utils/eventDate";
import { getEventFilter } from "../utils/eventFilters";

interface EventCardProps {
  attendees: number;
  event: EventItem;
  onMorePress?: () => void;
  onPress?: () => void;
}

export function EventCard({ event, attendees, onPress, onMorePress }: EventCardProps) {
  const filter = getEventFilter(event);
  const retention = attendees > 0 ? Math.min(99, 72 + attendees * 2) : 0;

  return (
    <Pressable onPress={onPress} style={styles.eventCard}>
      <View style={styles.eventCardHeader}>
        <View style={[styles.statusBadge, filter === "Closed" && styles.statusBadgeClosed]}>
          <View style={[styles.statusDot, filter === "Closed" && styles.statusDotClosed]} />
          <Text style={styles.statusText}>{filter.toUpperCase()}</Text>
        </View>
        <Pressable onPress={onMorePress} hitSlop={8}>
          <MaterialIcons name="more-vert" size={20} color="#B7B0C8" />
        </Pressable>
      </View>

      <View style={styles.eventTitleRow}>
        <View style={styles.eventTitleBlock}>
          <Text numberOfLines={1} style={styles.eventTitle}>
            {event.title}
          </Text>
          <Text numberOfLines={1} style={styles.eventSubtitle}>
            {event.location ?? event.description ?? "Attendance activity"} • {formatEventTime(event.date)}
          </Text>
        </View>
        <View style={styles.eventWatermark}>
          <MaterialIcons name="church" size={62} color="rgba(201,194,255,0.08)" />
        </View>
      </View>

      {filter === "Closed" ? (
        <View style={styles.closedMetrics}>
          <View>
            <Text style={styles.metricValue}>{attendees}</Text>
            <Text style={styles.metricLabel}>ATTENDED</Text>
          </View>
          <View>
            <Text style={styles.metricValueAccent}>{retention}%</Text>
            <Text style={styles.metricLabel}>RETENTION</Text>
          </View>
        </View>
      ) : (
        <View style={styles.eventFooter}>
          <View style={styles.dateRow}>
            <MaterialIcons name="event" size={13} color="#8D88A0" />
            <Text style={styles.eventDateText}>{formatEventDate(event.date)}</Text>
          </View>
          <View style={styles.attendeeMetric}>
            <Text style={styles.attendeeCount}>{attendees}</Text>
            <Text style={styles.attendeeLabel}>{filter === "Upcoming" ? "REGISTERED" : "ATTENDEES"}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  eventCard: {
    minHeight: 142,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#191822",
    padding: 16,
    overflow: "hidden",
  },
  eventCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusBadge: {
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(124,120,255,0.16)",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
  },
  statusBadgeClosed: {
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#7C78FF",
  },
  statusDotClosed: {
    backgroundColor: "#858093",
  },
  statusText: {
    color: "#B7B1F9",
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
  },
  eventTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
  },
  eventTitleBlock: {
    flex: 1,
  },
  eventTitle: {
    color: "#F0EDF8",
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  eventSubtitle: {
    color: "#A9A4B7",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    marginTop: 5,
  },
  eventWatermark: {
    width: 68,
    alignItems: "flex-end",
  },
  eventFooter: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 20,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  eventDateText: {
    color: "#AAA5B7",
    fontFamily: fontFamily.bold,
    fontSize: 11,
  },
  attendeeMetric: {
    alignItems: "flex-end",
  },
  attendeeCount: {
    color: "#AFAAFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  attendeeLabel: {
    color: "#8C8799",
    fontFamily: fontFamily.extraBold,
    fontSize: 8,
  },
  closedMetrics: {
    flexDirection: "row",
    alignItems: "center",
    gap: 38,
    marginTop: 26,
  },
  metricValue: {
    color: "#E3E0EC",
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
    textAlign: "center",
  },
  metricValueAccent: {
    color: "#FFAD89",
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
    textAlign: "center",
  },
  metricLabel: {
    color: "#8E899C",
    fontFamily: fontFamily.extraBold,
    fontSize: 8,
    marginTop: 2,
    textAlign: "center",
  },
});
