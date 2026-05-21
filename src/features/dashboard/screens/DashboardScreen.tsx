import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Line, Rect, Svg, Text as SvgText } from "react-native-svg";

import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { fontFamily } from "../../../shared/constants/typography";
import { usePullToRefresh } from "../../../shared/hooks/usePullToRefresh";
import { selectActivityAttendees, selectRegisteredAttendees } from "../../attendance/attendanceSelectors";
import { fetchActivityAttendees, fetchAttendees, syncAttendanceQueue } from "../../attendance/attendanceThunks";
import { selectAuthSession } from "../../auth/authSelectors";
import { selectEvents } from "../../events/eventsSelectors";
import { fetchEvents } from "../../events/store/eventsThunks";
import type { EventItem } from "../../events/store/eventsSlice";
import type { RegisteredAttendee } from "../../attendance/types";
import { formatEventDate, formatEventTime } from "../../events/utils/eventDate";
import { getEventFilter } from "../../events/utils/eventFilters";
import {
  formatChartLabel,
  getAccent,
  getEventAttendeeCount,
  getFeaturedEvent,
  getInitials,
  getRecentAttendees,
  sortEventsMostRecent,
} from "../utils/dashboardHelpers";
import { ScreenHeroBackdrop } from "../../../shared/components/ScreenHeroBackdrop";
import { ScreenHeroHeader } from "../../../shared/components/ScreenHeroHeader";

type DashboardAction = "createEvent" | "addAttendee" | "scanQr" | "reports";

type QuickActionName = "event" | "attendee" | "scan";

function QuickActionCard({
  icon,
  label,
  primary = false,
  onPress,
}: {
  icon: QuickActionName;
  label: string;
  primary?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.quickActionCard, primary && styles.quickActionCardPrimary]}>
      <View style={[styles.quickActionIcon, primary && styles.quickActionIconPrimary]}>
        <MaterialIcons
          name={icon === "event" ? "event" : icon === "attendee" ? "person-add-alt-1" : "qr-code-scanner"}
          size={23}
          color="#FFFFFF"
        />
      </View>
      <Text style={[styles.quickActionLabel, primary && styles.quickActionLabelPrimary]}>{label}</Text>
    </Pressable>
  );
}

function AvatarBadge({
  name,
  size = 44,
  index = 0,
}: {
  name: string;
  size?: number;
  index?: number;
}) {
  const accent = getAccent(name, index);

  return (
    <View style={[styles.attendeeAvatar, { backgroundColor: accent, width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.attendeeAvatarText, { fontSize: Math.max(12, size * 0.28) }]}>{getInitials(name)}</Text>
    </View>
  );
}

function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderCopy}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

function StatusPill({ label }: { label: string }) {
  return (
    <View style={styles.statusPill}>
      <Text style={styles.statusPillText}>{label.toUpperCase()}</Text>
    </View>
  );
}

function EventCard({
  event,
  attendeeCount,
  variant,
  onPress,
}: {
  event: EventItem;
  attendeeCount: number;
  variant: "hero" | "carousel";
  onPress?: () => void;
}) {
  const status = getEventFilter(event);
  const isHero = variant === "hero";

  return (
    <Pressable
      onPress={onPress}
      style={[
        isHero ? styles.heroEventCard : styles.carouselEventCard,
        status === "Ongoing" && (isHero ? styles.heroEventCardOngoing : styles.carouselEventCardOngoing),
        status === "Upcoming" && (isHero ? styles.heroEventCardUpcoming : styles.carouselEventCardUpcoming),
        status === "Closed" && (isHero ? styles.heroEventCardClosed : styles.carouselEventCardClosed),
      ]}
    >
      <View style={styles.eventCardGlowOne} />
      <View style={styles.eventCardGlowTwo} />

      <View style={styles.eventCardTopRow}>
        <StatusPill label={status} />
        <Text style={[styles.eventCardCount, isHero && styles.eventCardCountHero]}>{attendeeCount} attendees</Text>
      </View>

      <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.eventCardTitle, isHero && styles.eventCardTitleHero]}>
        {event.title}
      </Text>

      <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.eventCardLocation, isHero && styles.eventCardLocationHero]}>
        {event.location ?? "No location set"}
      </Text>

      <View style={styles.eventCardMetaRow}>
        <View style={styles.eventCardMetaItem}>
          <MaterialIcons name="schedule" size={14} color={isHero ? "#C9C2FF" : "#918BA1"} />
          <Text style={[styles.eventCardMetaText, isHero && styles.eventCardMetaTextHero]}>
            {formatEventDate(event.date)} • {formatEventTime(event.date)}
          </Text>
        </View>
      </View>

      {event.description ? (
        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.eventCardDescription, isHero && styles.eventCardDescriptionHero]}>
          {event.description}
        </Text>
      ) : null}
    </Pressable>
  );
}

function EventCarousel({
  events,
  activityAttendees,
  onOpenEvent,
}: {
  events: EventItem[];
  activityAttendees: { activityId: string }[];
  onOpenEvent?: (eventId: string) => void;
}) {
  const { width } = useWindowDimensions();
  const sortedEvents = sortEventsMostRecent(events);
  const cardWidth = Math.min(332, Math.max(280, width - 56));

  if (sortedEvents.length === 0) {
    return (
      <View style={styles.emptyFeedCard}>
        <MaterialIcons name="event-busy" size={24} color="#7F8CB0" />
        <Text style={styles.emptyFeedTitle}>No events yet</Text>
        <Text style={styles.emptyFeedText}>Create an event to start the recent activity carousel.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      decelerationRate="fast"
      snapToInterval={cardWidth + 12}
      snapToAlignment="start"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.carouselContent}
    >
      {sortedEvents.map((event, index) => (
        <View key={event.id} style={{ width: cardWidth, height: 188, marginRight: index === sortedEvents.length - 1 ? 0 : 12 }}>
          <EventCard
            event={event}
            attendeeCount={getEventAttendeeCount(event.id, activityAttendees)}
            onPress={() => onOpenEvent?.(event.id)}
            variant="carousel"
          />
        </View>
      ))}
    </ScrollView>
  );
}

function AttendanceChart({
  events,
  activityAttendees,
  registeredCount,
}: {
  events: EventItem[];
  activityAttendees: { activityId: string }[];
  registeredCount: number;
}) {
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(280, width - 60);
  const barAreaWidth = chartWidth - 54;
  const graphHeight = 172;
  const graphWidth = Math.max(280, chartWidth - 12);
  const chartEvents = sortEventsMostRecent(events).slice(0, 6);

  const chartData = chartEvents.map((event) => {
    const attendeeCount = getEventAttendeeCount(event.id, activityAttendees);
    const rate = registeredCount > 0 ? Math.round((attendeeCount / registeredCount) * 100) : 0;

    return {
      attendeeCount,
      dateLabel: formatChartLabel(event.date),
      rate,
      title: event.title,
    };
  });

  const maxRate = Math.max(20, ...chartData.map((item) => item.rate));
  const avgRate =
    chartData.length > 0 ? Math.round(chartData.reduce((sum, item) => sum + item.rate, 0) / chartData.length) : 0;

  if (chartData.length === 0) {
    return (
      <View style={styles.chartEmptyCard}>
        <MaterialIcons name="insights" size={22} color="#7F8CB0" />
        <Text style={styles.emptyFeedTitle}>No attendance data yet</Text>
        <Text style={styles.emptyFeedText}>Once events have attendees, the snapshot graph will appear here.</Text>
      </View>
    );
  }

  return (
    <View style={styles.chartCard}>
      <View style={styles.chartHeader}>
        <View>
          <Text style={styles.chartTitle}>Attendee rate snapshot</Text>
          <Text style={styles.chartSubtitle}>Recent events compared against the registered attendee pool.</Text>
        </View>
        <View style={styles.chartPill}>
          <Text style={styles.chartPillText}>AVG {avgRate}%</Text>
        </View>
      </View>

      <View style={styles.chartSurface}>
        <Svg width={graphWidth} height={graphHeight}>
          {Array.from({ length: 5 }, (_, index) => {
            const y = 16 + index * 30;
            return <Line key={`grid-${index}`} x1="0" y1={y} x2={barAreaWidth} y2={y} stroke="rgba(148,163,184,0.16)" strokeWidth="1" />;
          })}

          {chartData.map((item, index) => {
            const barWidth = Math.min(34, (barAreaWidth - (chartData.length - 1) * 14) / chartData.length);
            const gap = 14;
            const availableHeight = 118;
            const barHeight = Math.max(10, Math.round((item.rate / maxRate) * availableHeight));
            const x = 6 + index * (barWidth + gap);
            const y = 138 - barHeight;

            return (
              <React.Fragment key={`${item.title}-${item.dateLabel}`}>
                <SvgText x={x + barWidth / 2} y={18} textAnchor="middle" fill="#9FB0CA" fontSize="10" fontWeight="700">
                  {`${item.rate}%`}
                </SvgText>
                <Rect x={x} y={y} width={barWidth} height={barHeight} rx="10" fill="#2B74FF" />
                <Rect x={x} y={y + Math.max(0, barHeight - 14)} width={barWidth} height={14} rx="10" fill="#1854D9" opacity="0.55" />
                <SvgText x={x + barWidth / 2} y={158} textAnchor="middle" fill="#918BA1" fontSize="10" fontWeight="700">
                  {item.dateLabel}
                </SvgText>
              </React.Fragment>
            );
          })}
        </Svg>
      </View>

      <View style={styles.chartLegendRow}>
        {chartData.slice(0, 3).map((item) => (
          <View key={`${item.title}-legend`} style={styles.chartLegendItem}>
            <View style={styles.chartLegendDot} />
            <Text numberOfLines={1} style={styles.chartLegendText}>
              {item.title}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function AttendeeCarousel({ attendees }: { attendees: RegisteredAttendee[] }) {
  const sortedAttendees = getRecentAttendees(attendees);
  const cardWidth = 112;

  if (sortedAttendees.length === 0) {
    return (
      <View style={styles.emptyFeedCard}>
        <MaterialIcons name="groups" size={24} color="#7F8CB0" />
        <Text style={styles.emptyFeedTitle}>No attendees yet</Text>
        <Text style={styles.emptyFeedText}>Recently added attendees will appear here as a carousel.</Text>
      </View>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.attendeeCarouselContent}>
      {sortedAttendees.map((attendee, index) => (
        <View key={attendee.id} style={{ width: cardWidth, height: 102, marginRight: index === sortedAttendees.length - 1 ? 0 : 12 }}>
          <View style={styles.attendeeCard}>
            <AvatarBadge name={attendee.fullName} size={56} index={index} />
            <Text numberOfLines={1} ellipsizeMode="tail" style={styles.attendeeCardName}>
              {attendee.fullName}
            </Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

interface DashboardScreenProps {
  onOpenEvent?: (eventId: string) => void;
  onQuickAction?: (action: DashboardAction) => void;
}

export function DashboardScreen({ onQuickAction, onOpenEvent }: DashboardScreenProps) {
  const dispatch = useAppDispatch();
  const session = useAppSelector(selectAuthSession);
  const events = useAppSelector(selectEvents);
  const activityAttendees = useAppSelector(selectActivityAttendees);
  const registeredAttendees = useAppSelector(selectRegisteredAttendees);

  React.useEffect(() => {
    dispatch(fetchEvents());
    dispatch(fetchAttendees());
    dispatch(fetchActivityAttendees());
  }, [dispatch]);

  const refreshDashboard = React.useCallback(() => {
    return Promise.all([
      dispatch(fetchEvents()).unwrap(),
      dispatch(fetchAttendees()).unwrap(),
      dispatch(fetchActivityAttendees()).unwrap(),
      dispatch(syncAttendanceQueue()).unwrap(),
    ]);
  }, [dispatch]);
  const { refreshing, onRefresh } = usePullToRefresh(refreshDashboard);

  const featuredEvent = getFeaturedEvent(events);
  const featuredAttendanceCount = featuredEvent ? getEventAttendeeCount(featuredEvent.id, activityAttendees) : 0;
  const heroSubtitle =
    featuredEvent == null
      ? "Create your first event"
      : getEventFilter(featuredEvent) === "Closed"
      ? "Most recently closed event"
      : getEventFilter(featuredEvent) === "Ongoing"
        ? "Live event in progress"
        : "Next event coming up";

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <ScreenHeroBackdrop />
        <ScreenHeroHeader email={session?.email} title="Attendance dashboard" />

        <View style={styles.heroCopy}>
          <Text style={styles.heroEyebrow}>{heroSubtitle}</Text>
        </View>

        {featuredEvent ? (
          <EventCard
            event={featuredEvent}
            attendeeCount={featuredAttendanceCount}
            onPress={() => onOpenEvent?.(featuredEvent.id)}
            variant="hero"
          />
        ) : (
          <View style={styles.heroEmptyCard}>
            <MaterialIcons name="event-note" size={24} color="#DDEBFF" />
            <Text style={styles.heroEmptyTitle}>No event to feature yet</Text>
            <Text style={styles.heroEmptyText}>Use Create event to populate the dashboard hero.</Text>
          </View>
        )}
      </View>

      <View style={styles.feedShell}>
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#2B74FF"
              colors={["#2B74FF"]}
              progressBackgroundColor="#FFFFFF"
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.feedContent}
        >
          <View style={styles.feedSection}>
            <SectionHeader title="Quick Actions" subtitle="Start with the core attendance tasks." />
            <View style={styles.quickActionsRow}>
              <QuickActionCard icon="event" label="Create event" primary onPress={() => onQuickAction?.("createEvent")} />
              <QuickActionCard icon="attendee" label="Add attendee" onPress={() => onQuickAction?.("addAttendee")} />
              <QuickActionCard icon="scan" label="Scan QR" onPress={() => onQuickAction?.("scanQr")} />
            </View>
          </View>

          <View style={styles.feedSection}>
            <SectionHeader title="Recent Events" subtitle="Newest to oldest." />
            <EventCarousel events={events} activityAttendees={activityAttendees} onOpenEvent={onOpenEvent} />
          </View>

          <View style={styles.feedSection}>
            <SectionHeader title="Attendance Snapshot" subtitle="Quick report of attendee rates." />
            <AttendanceChart
              events={events}
              activityAttendees={activityAttendees}
              registeredCount={registeredAttendees.length}
            />
          </View>

          <View style={styles.feedSection}>
            <SectionHeader title="Recent Attendees" subtitle="Most recently added attendees." action="VIEW ALL" />
            <AttendeeCarousel attendees={registeredAttendees} />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0E0D16",
  },
  hero: {
    minHeight: 252,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
    overflow: "hidden",
    backgroundColor: "#0E0D16",
  },
  heroCopy: {
    marginTop: 14,
    marginBottom: 12,
  },
  heroEyebrow: {
    color: "#C9C2FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  heroEventCard: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#181824",
    padding: 15,
    marginBottom: 10,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 10,
  },
  heroEventCardOngoing: {
    backgroundColor: "#181824",
  },
  heroEventCardUpcoming: {
    backgroundColor: "#181824",
  },
  heroEventCardClosed: {
    backgroundColor: "#181824",
  },
  heroEmptyCard: {
    minHeight: 156,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#181824",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    gap: 7,
  },
  heroEmptyTitle: {
    color: "#FFFFFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 16,
    textAlign: "center",
  },
  heroEmptyText: {
    color: "#918BA1",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
  carouselEventCard: {
    position: "relative",
    overflow: "hidden",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#181824",
    padding: 15,
    height: 188,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
    elevation: 6,
  },
  carouselEventCardOngoing: {
    borderColor: "rgba(201,194,255,0.14)",
    backgroundColor: "#181824",
  },
  carouselEventCardUpcoming: {
    borderColor: "rgba(201,194,255,0.1)",
  },
  carouselEventCardClosed: {
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#181824",
  },
  eventCardGlowOne: {
    position: "absolute",
    top: -42,
    right: -28,
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: "rgba(95,103,255,0.12)",
  },
  eventCardGlowTwo: {
    position: "absolute",
    bottom: -40,
    left: -24,
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: "rgba(47,66,91,0.16)",
  },
  eventCardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  statusPill: {
    minHeight: 22,
    paddingHorizontal: 9,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(95,103,255,0.14)",
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.12)",
  },
  statusPillText: {
    color: "#C9C2FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  eventCardCount: {
    color: "#8F8B9D",
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
  },
  eventCardCountHero: {
    color: "#DDEBFF",
  },
  eventCardTitle: {
    marginTop: 12,
    color: "#ECE8F4",
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
    lineHeight: 22,
  },
  eventCardTitleHero: {
    color: "#F4F1FF",
    fontSize: 20,
    lineHeight: 24,
  },
  eventCardLocation: {
    marginTop: 6,
    color: "#C9C2FF",
    fontFamily: fontFamily.bold,
    fontSize: 12,
  },
  eventCardLocationHero: {
    color: "#D9D4E6",
  },
  eventCardMetaRow: {
    marginTop: 10,
  },
  eventCardMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  eventCardMetaText: {
    color: "#918BA1",
    fontFamily: fontFamily.extraBold,
    fontSize: 11,
  },
  eventCardMetaTextHero: {
    color: "#C9C2FF",
  },
  eventCardDescription: {
    marginTop: 10,
    color: "#918BA1",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 17,
  },
  eventCardDescriptionHero: {
    color: "#D9D4E6",
  },
  feedShell: {
    flex: 1,
    marginTop: -14,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: "#0E0D16",
    overflow: "hidden",
  },
  feedContent: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 0,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  sectionHeaderCopy: {
    flex: 1,
    paddingRight: 12,
  },
  sectionTitle: {
    color: "#ECE8F4",
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
  },
  sectionSubtitle: {
    marginTop: 3,
    color: "#918BA1",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 16,
  },
  sectionAction: {
    color: "#8F8BFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  feedSection: {
    marginBottom: 10,
  },
  quickActionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickActionCard: {
    flex: 1,
    minHeight: 108,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#181824",
    paddingHorizontal: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 6,
  },
  quickActionCardPrimary: {
    backgroundColor: "#615BFF",
    borderColor: "#615BFF",
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#263E55",
  },
  quickActionIconPrimary: {
    backgroundColor: "#2F425B",
  },
  quickActionLabel: {
    color: "#D9D4E6",
    fontFamily: fontFamily.extraBold,
    fontSize: 11,
    textAlign: "center",
    lineHeight: 14,
  },
  quickActionLabelPrimary: {
    color: "#FFFFFF",
  },
  carouselContent: {
    paddingRight: 6,
  },
  emptyFeedCard: {
    minHeight: 132,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#181824",
    padding: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  emptyFeedTitle: {
    color: "#D9D4E6",
    fontFamily: fontFamily.extraBold,
    fontSize: 15,
    textAlign: "center",
  },
  emptyFeedText: {
    color: "#918BA1",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
  chartCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#181824",
    padding: 16,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 6,
  },
  chartEmptyCard: {
    minHeight: 148,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.1)",
    backgroundColor: "#181824",
    padding: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  chartHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  chartTitle: {
    color: "#ECE8F4",
    fontFamily: fontFamily.extraBold,
    fontSize: 16,
  },
  chartSubtitle: {
    marginTop: 3,
    color: "#918BA1",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 16,
    maxWidth: 220,
  },
  chartPill: {
    minHeight: 24,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#263E55",
  },
  chartPillText: {
    color: "#C9C2FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
    letterSpacing: 0.4,
  },
  chartSurface: {
    marginTop: 10,
    alignItems: "center",
  },
  chartLegendRow: {
    marginTop: 4,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chartLegendItem: {
    maxWidth: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  chartLegendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#615BFF",
  },
  chartLegendText: {
    flex: 1,
    color: "#D9D4E6",
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
  },
  attendeeCarouselContent: {
    paddingRight: 6,
  },
  attendeeCard: {
    flex: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 8,
  },
  attendeeAvatar: {
    alignItems: "center",
    justifyContent: "center",
  },
  attendeeAvatarText: {
    color: "#FFFFFF",
    fontFamily: fontFamily.extraBold,
  },
  attendeeCardName: {
    color: "#E9E4F3",
    fontFamily: fontFamily.extraBold,
    fontSize: 11,
    textAlign: "center",
    minHeight: 14,
  },
});
