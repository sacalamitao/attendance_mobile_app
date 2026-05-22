import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { fontFamily } from "../../../shared/constants/typography";
import { usePullToRefresh } from "../../../shared/hooks/usePullToRefresh";
import { selectAuthSession } from "../../auth/authSelectors";
import { selectAttendanceLoading, selectRegisteredAttendees } from "../attendanceSelectors";
import { createAttendeeThunk, deleteAttendeeThunk, fetchAttendees, syncAttendanceQueue, updateAttendeeThunk } from "../attendanceThunks";
import { AttendeeCard } from "../components/AttendeeCard";
import { ConfirmDeleteAttendeeModal } from "../components/ConfirmDeleteAttendeeModal";
import { AttendeeDetailScreen } from "./AttendeeDetailScreen";
import { AttendeeSearchBar } from "../components/AttendeeSearchBar";
import { AttendeesSectionHeader } from "../components/AttendeesSectionHeader";
import { CreateAttendeeModal } from "../components/CreateAttendeeModal";
import { useRegisteredAttendees } from "../hooks/useRegisteredAttendees";
import type { CreateAttendeePayload } from "../types";
import { ScreenHeroBackdrop } from "../../../shared/components/ScreenHeroBackdrop";
import { ScreenHeroHeader } from "../../../shared/components/ScreenHeroHeader";
import { colors } from "../../../shared/theme";

interface AttendeesScreenProps {
  dashboardAction?: "createEvent" | "addAttendee" | "scanQr" | "reports" | null;
  onConsumeDashboardAction?: () => void;
}

export function AttendeesScreen({ dashboardAction, onConsumeDashboardAction }: AttendeesScreenProps) {
  const dispatch = useAppDispatch();
  const session = useAppSelector(selectAuthSession);
  const registeredAttendees = useAppSelector(selectRegisteredAttendees);
  const attendanceLoading = useAppSelector(selectAttendanceLoading);
  const [query, setQuery] = React.useState("");
  const [filterActive, setFilterActive] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [createError, setCreateError] = React.useState<string | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = React.useState<string | null>(null);
  const [editAttendeeId, setEditAttendeeId] = React.useState<string | null>(null);
  const [selectedAttendeeId, setSelectedAttendeeId] = React.useState<string | null>(null);
  const refreshAttendance = React.useCallback(async () => {
    await dispatch(syncAttendanceQueue()).unwrap();
    await dispatch(fetchAttendees()).unwrap();
  }, [dispatch]);
  const { refreshing, onRefresh } = usePullToRefresh(refreshAttendance);
  const attendees = useRegisteredAttendees(registeredAttendees, query);
  const selectedAttendee = React.useMemo(
    () => registeredAttendees.find((attendee) => attendee.id === selectedAttendeeId) ?? null,
    [registeredAttendees, selectedAttendeeId]
  );
  const deleteTarget = React.useMemo(
    () => registeredAttendees.find((attendee) => attendee.id === deleteTargetId) ?? null,
    [registeredAttendees, deleteTargetId]
  );
  const editTarget = React.useMemo(
    () => registeredAttendees.find((attendee) => attendee.id === editAttendeeId) ?? null,
    [registeredAttendees, editAttendeeId]
  );

  React.useEffect(() => {
    dispatch(fetchAttendees());
  }, [dispatch]);

  React.useEffect(() => {
  if (dashboardAction === "addAttendee") {
      setCreateOpen(true);
      onConsumeDashboardAction?.();
    }
  }, [dashboardAction, onConsumeDashboardAction]);

  const submitAttendee = (payload: CreateAttendeePayload) => {
    setCreateError(null);

    dispatch(createAttendeeThunk(payload))
      .unwrap()
      .then(() => {
        setCreateOpen(false);
        setCreateError(null);
        return dispatch(fetchAttendees()).unwrap();
      })
      .catch((error) => {
        setCreateError(getCreateErrorMessage(error));
      });
  };

  const confirmDeleteAttendee = () => {
    if (!deleteTarget) return;

    setDeleteError(null);
    dispatch(deleteAttendeeThunk(deleteTarget.id))
      .unwrap()
      .then(() => {
        setDeleteTargetId(null);
        setDeleteError(null);
        return dispatch(fetchAttendees()).unwrap();
      })
      .catch((error) => {
        setDeleteError(getCreateErrorMessage(error));
      });
  };

  if (selectedAttendee) {
    return (
      <>
        <AttendeeDetailScreen
          attendee={selectedAttendee}
          onBack={() => setSelectedAttendeeId(null)}
          onDelete={() => setDeleteTargetId(selectedAttendee.id)}
          onEdit={() => setEditAttendeeId(selectedAttendee.id)}
          onRefresh={onRefresh}
          refreshing={refreshing}
        />

        <CreateAttendeeModal
          errorMessage={createError}
          initialAttendee={editTarget}
          loading={attendanceLoading}
          submitLabel="Save Changes"
          title="Edit Attendee"
          visible={Boolean(editAttendeeId)}
          onClose={() => setEditAttendeeId(null)}
          onSubmit={(payload) => {
            if (!editTarget) return;
            dispatch(
              updateAttendeeThunk({
                attendeeId: editTarget.id,
                attendee: payload,
              })
            )
              .unwrap()
              .then(() => {
                setEditAttendeeId(null);
                return dispatch(fetchAttendees()).unwrap();
              })
              .catch((error) => setCreateError(getCreateErrorMessage(error)));
          }}
        />

        <ConfirmDeleteAttendeeModal
          attendee={deleteTarget}
          errorMessage={deleteError}
          loading={attendanceLoading}
          visible={Boolean(deleteTarget)}
          onCancel={() => {
            setDeleteTargetId(null);
            setDeleteError(null);
          }}
          onConfirm={confirmDeleteAttendee}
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
          <ScreenHeroHeader email={session?.email} title="Attendees" />
          <View style={styles.heroSpacer} />
          <AttendeeSearchBar
            query={query}
            onChangeQuery={setQuery}
            onToggleFilters={() => setFilterActive((active) => !active)}
          />
        </View>

        {filterActive ? (
          <View style={styles.filterNote}>
            <MaterialIcons name="verified-user" size={15} color={colors.accentText} />
            <Text style={styles.filterNoteText}>Showing registered attendees with QR access.</Text>
          </View>
        ) : null}

        <AttendeesSectionHeader total={attendees.length} />

        <View style={styles.list}>
          {attendees.map((attendee) => (
            <AttendeeCard
              key={attendee.id}
              attendee={attendee}
              onDeleteReveal={() => {
                setSelectedAttendeeId(attendee.id);
                setDeleteTargetId(attendee.id);
              }}
              onPress={() => setSelectedAttendeeId(attendee.id)}
            />
          ))}
        </View>

        {attendees.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="group-off" size={34} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No attendees found</Text>
            <Text style={styles.emptyText}>Try a different search or add a new attendee.</Text>
          </View>
        ) : null}
      </ScrollView>

      <Pressable style={styles.fab} onPress={() => setCreateOpen(true)}>
        <MaterialIcons name="add" size={30} color={colors.textOnAccent} />
      </Pressable>

      <CreateAttendeeModal
        errorMessage={createError}
        loading={attendanceLoading}
        visible={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setCreateError(null);
        }}
        onSubmit={submitAttendee}
      />
    </View>
  );
}

function getCreateErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message?: unknown }).message);
  }

  return "Unable to create attendee. Please try again.";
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
    marginBottom: 14,
  },
  heroSpacer: {
    height: 12,
  },
  filterNote: {
    minHeight: 34,
    borderRadius: 11,
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 11,
    marginTop: 10,
  },
  filterNoteText: {
    color: colors.accentText,
    fontFamily: fontFamily.bold,
    fontSize: 11,
  },
  list: {
    gap: 12,
    marginTop: 12,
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
    color: colors.textSoft,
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
