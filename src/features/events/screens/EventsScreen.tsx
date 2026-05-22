import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { selectActivityAttendees, selectAttendanceLoading, selectRegisteredAttendees } from "../../attendance/attendanceSelectors";
import {
  addActivityAttendeeThunk,
  checkInActivityAttendeeByQrCodeThunk,
  createAttendeeThunk,
  fetchActivityAttendees,
  fetchAttendees,
  removeActivityAttendeeThunk,
} from "../../attendance/attendanceThunks";
import { CreateAttendeeModal } from "../../attendance/components/CreateAttendeeModal";
import type { CreateAttendeePayload, RegisteredAttendee } from "../../attendance/types";
import { selectAuthSession } from "../../auth/authSelectors";
import { fontFamily } from "../../../shared/constants/typography";
import { usePullToRefresh } from "../../../shared/hooks/usePullToRefresh";
import { CreateEventModal } from "../components/CreateEventModal";
import { EventCard } from "../components/EventCard";
import { EventDetailScreen } from "./EventDetailScreen";
import { EventFilters } from "../components/EventFilters";
import { EventActionsModal } from "../components/EventActionsModal";
import { ConfirmDeleteEventModal } from "../components/ConfirmDeleteEventModal";
import { EventQrScannerModal } from "../components/EventQrScannerModal";
import { EventSearch } from "../components/EventSearch";
import { selectEvents, selectEventsLoading } from "../eventsSelectors";
import { useFilteredEvents } from "../hooks/useFilteredEvents";
import type { EventItem } from "../store/eventsSlice";
import { closeEventThunk, createEventThunk, deleteEventThunk, fetchEvents, updateEventThunk } from "../store/eventsThunks";
import { EventFilter, getEventFilter } from "../utils/eventFilters";
import { formatEventTime } from "../utils/eventDate";
import { ScreenHeroBackdrop } from "../../../shared/components/ScreenHeroBackdrop";
import { ScreenHeroHeader } from "../../../shared/components/ScreenHeroHeader";
import { colors } from "../../../shared/theme";

interface EventsScreenProps {
  dashboardAction?: "createEvent" | "addAttendee" | "scanQr" | "reports" | null;
  dashboardEventId?: string | null;
  onConsumeDashboardAction?: () => void;
  onConsumeDashboardEventId?: () => void;
}

function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  }
  return value.trim().slice(0, 2).toUpperCase() || "AT";
}

function getCreateErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message?: unknown }).message);
  }

  return "Unable to create event. Please try again.";
}

export function EventsScreen({
  dashboardAction,
  dashboardEventId,
  onConsumeDashboardAction,
  onConsumeDashboardEventId,
}: EventsScreenProps) {
  const dispatch = useAppDispatch();
  const session = useAppSelector(selectAuthSession);
  const events = useAppSelector(selectEvents);
  const loading = useAppSelector(selectEventsLoading);
  const attendanceLoading = useAppSelector(selectAttendanceLoading);
  const attendees = useAppSelector(selectRegisteredAttendees);
  const activityAttendees = useAppSelector(selectActivityAttendees);
  const [activeFilter, setActiveFilter] = React.useState<EventFilter>("Ongoing");
  const [hasSelectedFilter, setHasSelectedFilter] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [searchFocused, setSearchFocused] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [createError, setCreateError] = React.useState<string | null>(null);
  const [eventActionTargetId, setEventActionTargetId] = React.useState<string | null>(null);
  const [eventDeleteTargetId, setEventDeleteTargetId] = React.useState<string | null>(null);
  const [eventEditTargetId, setEventEditTargetId] = React.useState<string | null>(null);
  const [manualAttendeeOpen, setManualAttendeeOpen] = React.useState(false);
  const [manualAttendeeError, setManualAttendeeError] = React.useState<string | null>(null);
  const [qrScannerOpen, setQrScannerOpen] = React.useState(false);
  const [qrScannerError, setQrScannerError] = React.useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = React.useState<string | null>(null);
  const selectedEvent = React.useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );
  const actionTargetEvent = React.useMemo(
    () => events.find((event) => event.id === eventActionTargetId) ?? null,
    [events, eventActionTargetId]
  );
  const editTargetEvent = React.useMemo(
    () => events.find((event) => event.id === eventEditTargetId) ?? null,
    [events, eventEditTargetId]
  );
  const deleteTargetEvent = React.useMemo(
    () => events.find((event) => event.id === eventDeleteTargetId) ?? null,
    [events, eventDeleteTargetId]
  );

  React.useEffect(() => {
    dispatch(fetchEvents());
    dispatch(fetchAttendees());
    dispatch(fetchActivityAttendees());
  }, [dispatch]);

  React.useEffect(() => {
    if (!dashboardEventId) return;

    const event = events.find((item) => item.id === dashboardEventId);
    if (event) {
      setSelectedEventId(event.id);
      onConsumeDashboardEventId?.();
    }
  }, [dashboardEventId, events, onConsumeDashboardEventId]);

  React.useEffect(() => {
    if (!dashboardAction) return;

    if (dashboardAction === "createEvent") {
      setCreateOpen(true);
    } else if (dashboardAction === "scanQr") {
      if (selectedEvent) {
        setQrScannerOpen(true);
      } else if (events[0]) {
        setSelectedEventId(events[0].id);
        setQrScannerOpen(true);
      }
    } else if (dashboardAction === "reports") {
      if (!selectedEvent && events[0]) {
        setSelectedEventId(events[0].id);
      }
    }

    onConsumeDashboardAction?.();
  }, [dashboardAction, events, onConsumeDashboardAction, selectedEvent]);

  const refreshEvents = React.useCallback(async () => {
    await dispatch(fetchEvents()).unwrap();
    await dispatch(fetchAttendees()).unwrap();
    await dispatch(fetchActivityAttendees()).unwrap();
  }, [dispatch]);
  const { refreshing, onRefresh } = usePullToRefresh(refreshEvents);

  const attendeeCounts = React.useMemo(() => {
    return activityAttendees.reduce<Record<string, number>>((counts, activityAttendee) => {
      counts[activityAttendee.activityId] = (counts[activityAttendee.activityId] ?? 0) + 1;
      return counts;
    }, {});
  }, [activityAttendees]);

  const { eventCounts, searchSuggestions, visibleEvents } = useFilteredEvents({
    activeFilter,
    events,
    hasSelectedFilter,
    query,
    setActiveFilter,
  });

  const selectFilter = React.useCallback((filter: EventFilter) => {
    setHasSelectedFilter(true);
    setActiveFilter(filter);
    setSearchFocused(false);
  }, []);

  const selectSearchEvent = React.useCallback((event: EventItem) => {
    setQuery(event.title);
    setHasSelectedFilter(true);
    setActiveFilter(getEventFilter(event));
    setSearchFocused(false);
  }, []);

  const openEventActions = React.useCallback((event: EventItem) => {
    setSelectedEventId(event.id);
    setEventActionTargetId(event.id);
  }, []);

  const submitEvent = (payload: { title: string; description?: string; location?: string; date: string }) => {
    setCreateError(null);

    dispatch(createEventThunk(payload))
      .unwrap()
      .then((createdEvent) => {
        setCreateOpen(false);
        setCreateError(null);
        setQuery("");
        setHasSelectedFilter(true);
        setActiveFilter(getEventFilter(createdEvent));
        return dispatch(fetchEvents()).unwrap();
      })
      .catch((error) => {
        setCreateError(getCreateErrorMessage(error));
      });
  };

  const submitUpdatedEvent = (payload: { title: string; description?: string; location?: string; date: string }) => {
    if (!editTargetEvent) return;

    setCreateError(null);
    dispatch(updateEventThunk({ eventId: editTargetEvent.id, event: payload }))
      .unwrap()
      .then(() => {
        setEventEditTargetId(null);
        return dispatch(fetchEvents()).unwrap();
      })
      .catch((error) => setCreateError(getCreateErrorMessage(error)));
  };

  const submitManualAttendee = (payload: CreateAttendeePayload) => {
    setManualAttendeeError(null);

    dispatch(createAttendeeThunk(payload))
      .unwrap()
      .then(async (attendee) => {
        if (selectedEvent) {
          await dispatch(addActivityAttendeeThunk({ activityId: selectedEvent.id, attendeeId: attendee.id })).unwrap();
        }
      })
      .then(() => {
        setManualAttendeeOpen(false);
        setManualAttendeeError(null);
        return Promise.all([dispatch(fetchAttendees()).unwrap(), dispatch(fetchActivityAttendees()).unwrap()]);
      })
      .catch((error) => {
        setManualAttendeeError(getCreateErrorMessage(error));
      });
  };

  const addRegisteredAttendeesToEvent = async (selectedAttendees: RegisteredAttendee[]) => {
    if (!selectedEvent || selectedAttendees.length === 0) return;

    setManualAttendeeError(null);
    try {
      await Promise.all(
        selectedAttendees.map((attendee) =>
          dispatch(
            addActivityAttendeeThunk({
              activityId: selectedEvent.id,
              attendeeId: attendee.id,
              checkedIn: true,
            })
          ).unwrap()
        )
      );
      await dispatch(fetchActivityAttendees()).unwrap();
    } catch (error) {
      setManualAttendeeError(getCreateErrorMessage(error));
      throw error;
    }
  };

  const submitQrCode = (qrcode: string) => {
    if (!selectedEvent) return;

    setQrScannerError(null);
    dispatch(checkInActivityAttendeeByQrCodeThunk({ activityId: selectedEvent.id, qrcode }))
      .unwrap()
      .then(() => {
        setQrScannerOpen(false);
        setQrScannerError(null);
        return dispatch(fetchActivityAttendees()).unwrap();
      })
      .catch((error) => {
        setQrScannerError(getCreateErrorMessage(error));
      });
  };

  const removeAttendeeFromEvent = (activityAttendeeId: string) => {
    dispatch(removeActivityAttendeeThunk(activityAttendeeId))
      .unwrap()
      .then(() => dispatch(fetchActivityAttendees()).unwrap())
      .catch(() => undefined);
  };

  const closeSelectedEvent = React.useCallback(async () => {
    if (!selectedEvent) return;

    await dispatch(closeEventThunk(selectedEvent.id)).unwrap();
    await dispatch(fetchEvents()).unwrap();
  }, [dispatch, selectedEvent]);

  const deleteSelectedEvent = React.useCallback(async () => {
    if (!deleteTargetEvent) return;

    setCreateError(null);
    await dispatch(deleteEventThunk(deleteTargetEvent.id)).unwrap();
    setEventDeleteTargetId(null);
    await dispatch(fetchEvents()).unwrap();
    if (selectedEventId === deleteTargetEvent.id) {
      setSelectedEventId(null);
    }
  }, [deleteTargetEvent, dispatch, selectedEventId]);

  if (selectedEvent) {
    return (
      <>
        <EventDetailScreen
          activityAttendees={activityAttendees}
          attendees={attendees}
          event={selectedEvent}
          loading={attendanceLoading}
          onAddRegisteredAttendees={addRegisteredAttendeesToEvent}
          onBack={() => setSelectedEventId(null)}
          onCloseEvent={closeSelectedEvent}
          onManualAdd={() => setManualAttendeeOpen(true)}
          onRefresh={onRefresh}
          onRemoveAttendee={removeAttendeeFromEvent}
          onScanQr={() => setQrScannerOpen(true)}
          refreshing={refreshing}
          onEditEvent={() => setEventEditTargetId(selectedEvent.id)}
          onDeleteEvent={() => setEventDeleteTargetId(selectedEvent.id)}
        />

        <CreateEventModal
          errorMessage={createError}
          initialEvent={editTargetEvent}
          loading={attendanceLoading}
          submitLabel="Save Changes"
          title="Edit Event"
          visible={Boolean(eventEditTargetId)}
          onClose={() => setEventEditTargetId(null)}
          onSubmit={submitUpdatedEvent}
        />

      <EventActionsModal
        eventTitle={actionTargetEvent?.title ?? ""}
        eventClosed={actionTargetEvent?.status === "closed"}
        visible={Boolean(actionTargetEvent)}
        onClose={() => setEventActionTargetId(null)}
        onEdit={() => {
          if (actionTargetEvent) {
              setEventEditTargetId(actionTargetEvent.id);
              setEventActionTargetId(null);
            }
          }}
          onDelete={() => {
            if (actionTargetEvent) {
              setEventDeleteTargetId(actionTargetEvent.id);
              setEventActionTargetId(null);
            }
          }}
        />

        <ConfirmDeleteEventModal
          eventTitle={deleteTargetEvent?.title ?? ""}
          loading={attendanceLoading}
          visible={Boolean(eventDeleteTargetId)}
          onCancel={() => setEventDeleteTargetId(null)}
          onConfirm={deleteSelectedEvent}
        />

        <EventQrScannerModal
          errorMessage={qrScannerError}
          loading={attendanceLoading}
          visible={qrScannerOpen}
          onClose={() => {
            setQrScannerOpen(false);
            setQrScannerError(null);
          }}
          onSubmit={submitQrCode}
          />

        <CreateAttendeeModal
          errorMessage={manualAttendeeError}
          loading={attendanceLoading}
          visible={manualAttendeeOpen}
          onClose={() => {
            setManualAttendeeOpen(false);
            setManualAttendeeError(null);
          }}
          onSubmit={submitManualAttendee}
        />
      </>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
            progressBackgroundColor={colors.surface}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroShell}>
          <ScreenHeroBackdrop variant="wide" />
          <ScreenHeroHeader email={session?.email} title="Events" />
          <View style={styles.heroSpacer} />
          <EventSearch
            eventCounts={eventCounts}
            onSelectEvent={selectSearchEvent}
            onSelectFilter={selectFilter}
            query={query}
            searchFocused={searchFocused}
            searchSuggestions={searchSuggestions}
            setQuery={setQuery}
            setSearchFocused={setSearchFocused}
            totalEvents={events.length}
          />
        </View>

          <View style={styles.recentSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeaderTitle}>Recent Attendees</Text>
              <Text style={styles.sectionHeaderAction}>LATEST CHECK-INS</Text>
            </View>
            <View style={styles.recentAttendeesRow}>
              {activityAttendees
                .slice()
                .sort((a, b) => new Date(b.checkedInAt ?? b.createdAt ?? 0).getTime() - new Date(a.checkedInAt ?? a.createdAt ?? 0).getTime())
                .slice(0, 5)
                .map((join) => (
                  <View key={join.id} style={styles.recentAttendeeCard}>
                    <View style={styles.recentAttendeeAvatar}>
                      <Text style={styles.recentAttendeeInitials}>{getInitials(join.attendee?.fullName ?? "A")}</Text>
                    </View>
                    <Text numberOfLines={1} style={styles.recentAttendeeName}>
                      {join.attendee?.fullName ?? "Unknown"}
                    </Text>
                    <Text style={styles.recentAttendeeTime}>{formatEventTime(join.checkedInAt ?? join.createdAt ?? "")}</Text>
                  </View>
                ))}
            </View>
          </View>
        
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.title}>Your Events</Text>
          <Text style={styles.sectionHeaderAction}>{events.length} TOTAL</Text>
        </View>
        <EventFilters activeFilter={activeFilter} eventCounts={eventCounts} onSelectFilter={selectFilter} />

        <View style={styles.eventList}>
          {visibleEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              attendees={attendeeCounts[event.id] ?? 0}
              onPress={() => setSelectedEventId(event.id)}
              onMorePress={() => openEventActions(event)}
            />
          ))}
        </View>

        {!loading && visibleEvents.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="event-busy" size={34} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No {activeFilter.toLowerCase()} events</Text>
            <Text style={styles.emptyText}>Create a new activity by tapping the add button or adjust your search.</Text>
          </View>
        ) : null}
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => setCreateOpen(true)}>
        <MaterialIcons name="add" size={30} color={colors.textOnAccent} />
      </Pressable>

      <CreateEventModal
        errorMessage={createError}
        visible={createOpen}
        loading={loading}
        onClose={() => {
          setCreateOpen(false);
          setCreateError(null);
        }}
        onSubmit={submitEvent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.appBackground,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 96,
  },
  heroShell: {
    position: "relative",
    overflow: "hidden",
    marginHorizontal: -18,
    paddingHorizontal: 18,
    paddingBottom: 14,
    marginBottom: 18,
  },
  heroSpacer: {
    height: 12,
  },
  recentSection: {
    // marginTop: 18,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    marginTop: 20,
  },
  sectionHeaderTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  sectionHeaderAction: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  recentAttendeesRow: {
    flexDirection: "row",
    gap: 10,
  },
  recentAttendeeCard: {
    flex: 1,
    minHeight: 102,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    alignItems: "center",
    justifyContent: "space-between",
  },
  recentAttendeeAvatar: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  recentAttendeeInitials: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 12,
  },
  recentAttendeeName: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 11,
  },
  recentAttendeeTime: {
    color: colors.textMuted,
    fontFamily: fontFamily.bold,
    fontSize: 9,
  },
  eventList: {
    gap: 14,
    marginTop: 18,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 42,
    gap: 7,
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 15,
  },
  emptyText: {
    color: colors.textMuted,
    fontFamily: fontFamily.semibold,
    fontSize: 12,
  },
  fab: {
    position: "absolute",
    right: 18,
    bottom: 22,
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.32,
    shadowRadius: 16,
    elevation: 10,
  },
});
