import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { ImageBackground, Pressable, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import { colors } from "../../../shared/theme";
import type { EventItem } from "../store/eventsSlice";
import { formatEventDate, formatEventTime } from "../utils/eventDate";
import { getEventFilter } from "../utils/eventFilters";
import { getEventCardBackgroundSource } from "../../../shared/utils/eventCardBackground";

interface EventCardProps {
  attendees: number;
  event: EventItem;
  onMorePress?: () => void;
  onPress?: () => void;
}

export function EventCard({ event, attendees, onPress, onMorePress }: EventCardProps) {
  const filter = getEventFilter(event);
  const retention = attendees > 0 ? Math.min(99, 72 + attendees * 2) : 0;
  const backgroundSource = getEventCardBackgroundSource(event.id);

  return (
    <Pressable onPress={onPress} style={styles.eventCard}>
      <ImageBackground
        source={backgroundSource}
        resizeMode="cover"
        blurRadius={10}
        imageStyle={styles.eventCardImage}
        style={styles.eventCardImageWrap}
      >
        <View style={styles.eventCardBackdrop} />
        <View style={styles.eventCardContent}>
          <View style={styles.eventCardGlass}>
            <View style={styles.eventCardHeader}>
              <View style={[styles.statusBadge, filter === "Closed" && styles.statusBadgeClosed]}>
                <View style={[styles.statusDot, filter === "Closed" && styles.statusDotClosed]} />
                <Text style={styles.statusText}>{filter.toUpperCase()}</Text>
              </View>
              <Pressable onPress={onMorePress} hitSlop={8}>
                <MaterialIcons name="more-vert" size={20} color={colors.textMuted} />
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
                <MaterialIcons name="church" size={62} color={colors.accentSoft} />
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
                  <MaterialIcons name="event" size={13} color={colors.textMuted} />
                  <Text style={styles.eventDateText}>{formatEventDate(event.date)}</Text>
                </View>
                <View style={styles.attendeeMetric}>
                  <Text style={styles.attendeeCount}>{attendees}</Text>
                  <Text style={styles.attendeeLabel}>{filter === "Upcoming" ? "REGISTERED" : "ATTENDEES"}</Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </ImageBackground>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  eventCard: {
    minHeight: 142,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  eventCardImageWrap: {
    width: "100%",
    minHeight: 142,
  },
  eventCardImage: {
    borderRadius: 14,
  },
  eventCardBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.04)",
  },
  eventCardContent: {
    minHeight: 142,
    padding: 12,
    justifyContent: "center",
  },
  eventCardGlass: {
    minHeight: 118,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.78)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.45)",
    padding: 14,
    justifyContent: "center",
  },
  eventCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusBadge: {
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.accentSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
  },
  statusBadgeClosed: {
    backgroundColor: colors.surfaceSoft,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  statusDotClosed: {
    backgroundColor: colors.textMuted,
  },
  statusText: {
    color: colors.accentText,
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
    color: "#182132",
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  eventSubtitle: {
    color: "#42516A",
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
    color: "#42516A",
    fontFamily: fontFamily.bold,
    fontSize: 11,
  },
  attendeeMetric: {
    alignItems: "flex-end",
  },
  attendeeCount: {
    color: "#1E4FD6",
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  attendeeLabel: {
    color: "#42516A",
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
    color: "#182132",
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
    textAlign: "center",
  },
  metricValueAccent: {
    color: "#C83F56",
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
    textAlign: "center",
  },
  metricLabel: {
    color: "#42516A",
    fontFamily: fontFamily.extraBold,
    fontSize: 8,
    marginTop: 2,
    textAlign: "center",
  },
});
