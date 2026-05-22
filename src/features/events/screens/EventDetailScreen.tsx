import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";
import type { ActivityAttendee, RegisteredAttendee } from "../../attendance/types";
import { EventManualAttendeeSearch } from "../components/EventManualAttendeeSearch";
import type { EventItem } from "../store/eventsSlice";
import { formatEventDate, formatEventTime } from "../utils/eventDate";
import { buildEventAttendanceCsv, buildEventAttendanceWorkbookBase64 } from "../utils/eventReport";
import { colors } from "../../../shared/theme";

interface EventDetailScreenProps {
  activityAttendees: ActivityAttendee[];
  attendees: RegisteredAttendee[];
  event: EventItem;
  loading: boolean;
  onBack: () => void;
  onDeleteEvent: () => void;
  onAddRegisteredAttendees: (attendees: RegisteredAttendee[]) => Promise<void> | void;
  onEditEvent: () => void;
  onManualAdd: () => void;
  onCloseEvent: () => Promise<void>;
  onRefresh: () => void;
  onRemoveAttendee: (attendeeId: string) => void;
  onScanQr: () => void;
  refreshing: boolean;
}

export function EventDetailScreen({
  activityAttendees,
  attendees,
  event,
  loading,
  onBack,
  onDeleteEvent,
  onAddRegisteredAttendees,
  onEditEvent,
  onCloseEvent,
  onManualAdd,
  onRefresh,
  onRemoveAttendee,
  onScanQr,
  refreshing,
}: EventDetailScreenProps) {
  const [reportVisible, setReportVisible] = React.useState(false);
  const [reportError, setReportError] = React.useState<string | null>(null);
  const [exporting, setExporting] = React.useState(false);
  const eventActivityAttendees = React.useMemo(
    () => activityAttendees.filter((activityAttendee) => activityAttendee.activityId === event.id),
    [activityAttendees, event.id]
  );
  const eventAttendeeIds = React.useMemo(
    () => eventActivityAttendees.map((activityAttendee) => activityAttendee.attendeeId),
    [eventActivityAttendees]
  );
  const checkedInAttendees = React.useMemo(
    () => eventActivityAttendees.filter((activityAttendee) => activityAttendee.checkedIn),
    [eventActivityAttendees]
  );
  const reportCsv = React.useMemo(() => buildEventAttendanceCsv(event, activityAttendees), [activityAttendees, event]);
  const eventClosed = event.status === "closed";

  const closeAndExport = async () => {
    setReportError(null);
    setExporting(true);

    try {
      if (!eventClosed) {
        await onCloseEvent();
      }

      await shareEventReport(event, buildEventAttendanceWorkbookBase64(event, activityAttendees));
      setReportVisible(false);
    } catch (error) {
      setReportError(error instanceof Error ? error.message : "Unable to export event report.");
    } finally {
      setExporting(false);
    }
  };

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
        <View style={styles.headerRow}>
          <Pressable onPress={onBack} style={styles.iconButton}>
            <MaterialIcons name="arrow-back" size={21} color={colors.text} />
          </Pressable>
          <Text numberOfLines={1} style={styles.headerTitle}>
            Event Details
          </Text>
          <View style={styles.headerActions}>
            {eventClosed ? (
              <>
                <Pressable onPress={() => setReportVisible(true)} style={styles.closeButton}>
                  <Text style={styles.closeButtonText}>Report</Text>
                </Pressable>
                <Pressable onPress={onDeleteEvent} style={styles.headerActionButton}>
                  <MaterialIcons name="delete-outline" size={18} color="#C83F56" />
                </Pressable>
              </>
            ) : (
              <>
                <Pressable onPress={onEditEvent} style={styles.headerActionButton}>
                  <MaterialIcons name="edit" size={18} color={colors.accentText} />
                </Pressable>
                <Pressable onPress={onDeleteEvent} style={styles.closeButton}>
                  <Text style={styles.closeButtonText}>Delete</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>{eventClosed ? "CLOSED EVENT" : "ACTIVE EVENT"}</Text>
          </View>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.eventMeta}>{event.location ?? "No location"}</Text>
          {event.description ? <Text style={styles.eventDescription}>{event.description}</Text> : null}

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <MaterialIcons name="event" size={18} color={colors.accentText} />
              <Text style={styles.metaValue}>{formatEventDate(event.date)}</Text>
            </View>
            <View style={styles.metaItem}>
              <MaterialIcons name="schedule" size={18} color={colors.accentText} />
              <Text style={styles.metaValue}>{formatEventTime(event.date)}</Text>
            </View>
          </View>
        </View>

        {eventClosed ? null : (
          <>
            <View style={styles.actionRow}>
              <Pressable disabled={loading} onPress={onScanQr} style={styles.primaryAction}>
                <MaterialIcons name="qr-code-scanner" size={20} color={colors.textOnAccent} />
                <Text style={styles.primaryActionText}>Scan QR</Text>
              </Pressable>
              <Pressable disabled={loading} onPress={onManualAdd} style={styles.secondaryAction}>
              <MaterialIcons name="person-add-alt-1" size={20} color={colors.accentText} />
              <Text style={styles.secondaryActionText}>New Attendee</Text>
              </Pressable>
            </View>

            <EventManualAttendeeSearch
              attendees={attendees}
              disabled={loading}
              eventAttendeeIds={eventAttendeeIds}
              onAddAttendees={onAddRegisteredAttendees}
              onCreateNew={onManualAdd}
            />
          </>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Attendees</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{checkedInAttendees.length} LOGGED</Text>
          </View>
        </View>

        <View style={styles.attendeeList}>
          {checkedInAttendees.map((activityAttendee) => {
            const attendee = activityAttendee.attendee;
            if (!attendee) return null;

            return (
            <View key={activityAttendee.id} style={styles.attendeeRow}>
              <View style={styles.attendeeAvatar}>
                <Text style={styles.attendeeInitials}>{getInitials(attendee.fullName)}</Text>
              </View>
              <View style={styles.attendeeCopy}>
                <Text numberOfLines={1} style={styles.attendeeName}>
                  {attendee.fullName}
                </Text>
                <Text numberOfLines={1} style={styles.attendeeMeta}>
                  {attendee.type ?? "Unspecified"} • {activityAttendee.checkedInAt ? formatEventTime(activityAttendee.checkedInAt) : "No time"}
                </Text>
              </View>
              {eventClosed ? null : (
                <Pressable onPress={() => onRemoveAttendee(activityAttendee.id)} style={styles.removeButton}>
                  <MaterialIcons name="delete" size={21} color="#C83F56" />
                </Pressable>
              )}
            </View>
            );
          })}
        </View>

        {checkedInAttendees.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="how-to-reg" size={34} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No attendees logged</Text>
            <Text style={styles.emptyText}>Scan a QR code or add an attendee manually.</Text>
          </View>
        ) : null}
      </ScrollView>

      <ReportModal
        csv={reportCsv}
        errorMessage={reportError}
        eventClosed={eventClosed}
        exporting={exporting}
        onClose={() => setReportVisible(false)}
        onExport={closeAndExport}
        visible={reportVisible}
      />
    </View>
  );
}

function ReportModal({
  csv,
  errorMessage,
  eventClosed,
  exporting,
  onClose,
  onExport,
  visible,
}: {
  csv: string;
  errorMessage?: string | null;
  eventClosed: boolean;
  exporting: boolean;
  onClose: () => void;
  onExport: () => void;
  visible: boolean;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.reportBackdrop}>
        <View style={styles.reportCard}>
          <Text style={styles.reportTitle}>{eventClosed ? "Download report" : "Close event"}</Text>
          <Text style={styles.reportText}>
            {eventClosed
              ? "Download an Excel workbook for this event."
              : "Closing this event will lock the report details and prompt an Excel workbook download."}
          </Text>
          <ScrollView style={styles.reportPreview}>
              <Text style={styles.reportCsv}>{csv}</Text>
            </ScrollView>
          {errorMessage ? <Text style={styles.reportError}>{errorMessage}</Text> : null}
          <View style={styles.reportActions}>
            <Pressable disabled={exporting} onPress={onClose} style={styles.reportSecondaryButton}>
              <Text style={styles.reportSecondaryButtonText}>Cancel</Text>
            </Pressable>
            <Pressable disabled={exporting} onPress={onExport} style={[styles.reportButton, exporting && styles.reportButtonDisabled]}>
              <Text style={styles.reportButtonText}>{exporting ? "Preparing..." : eventClosed ? "Download" : "Close & Download"}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

async function shareEventReport(event: EventItem, workbookBase64: string) {
  const sharingAvailable = await Sharing.isAvailableAsync();
  if (!sharingAvailable) {
    throw new Error("File sharing is not available on this device.");
  }

  const fileName = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event"}-attendance.xlsx`;
  const fileUri = `${FileSystem.documentDirectory}${fileName}`;

  await FileSystem.writeAsStringAsync(fileUri, workbookBase64, { encoding: FileSystem.EncodingType.Base64 });
  await Sharing.shareAsync(fileUri, {
    dialogTitle: "Download event attendance report",
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    UTI: "org.openxmlformats.spreadsheetml.sheet",
  });
}

function getInitials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  return value.trim().slice(0, 2).toUpperCase() || "AT";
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
  headerRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 18,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerActionButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  closeButton: {
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.warningSoft,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 13,
  },
  closeButtonText: {
    color: "#C83F56",
    fontFamily: fontFamily.extraBold,
    fontSize: 12,
  },
  heroCard: {
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginTop: 16,
  },
  statusBadge: {
    alignSelf: "flex-start",
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  statusText: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 9,
  },
  eventTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 25,
    marginTop: 16,
  },
  eventMeta: {
    color: colors.textSoft,
    fontFamily: fontFamily.bold,
    fontSize: 13,
    marginTop: 5,
  },
  eventDescription: {
    color: colors.textMuted,
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },
  metaGrid: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  metaItem: {
    flex: 1,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: colors.surfaceSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
  },
  metaValue: {
    flex: 1,
    color: colors.text,
    fontFamily: fontFamily.bold,
    fontSize: 11,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  primaryAction: {
    flex: 1,
    height: 50,
    borderRadius: 15,
    backgroundColor: colors.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryActionText: {
    color: colors.textOnAccent,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  secondaryAction: {
    flex: 1,
    height: 50,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  secondaryActionText: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  sectionHeader: {
    minHeight: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 22,
  },
  sectionTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  countBadge: {
    height: 26,
    borderRadius: 9,
    backgroundColor: colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9,
  },
  countBadgeText: {
    color: colors.textMuted,
    fontFamily: fontFamily.extraBold,
    fontSize: 10,
  },
  attendeeList: {
    gap: 10,
    marginTop: 12,
  },
  attendeeRow: {
    minHeight: 70,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
  },
  attendeeAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  attendeeInitials: {
    color: colors.accentText,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  attendeeCopy: {
    flex: 1,
  },
  attendeeName: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 14,
  },
  attendeeMeta: {
    color: colors.textSoft,
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    marginTop: 3,
  },
  removeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.warningSoft,
    alignItems: "center",
    justifyContent: "center",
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
  reportBackdrop: {
    flex: 1,
    backgroundColor: "rgba(23, 32, 51, 0.18)",
    justifyContent: "center",
    padding: 18,
  },
  reportCard: {
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  reportTitle: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  reportText: {
    color: colors.textSoft,
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
  },
  reportPreview: {
    maxHeight: 220,
    borderRadius: 12,
    backgroundColor: colors.surfaceSoft,
    padding: 12,
    marginTop: 14,
  },
  reportCsv: {
    color: colors.text,
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 16,
  },
  reportButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  reportButtonDisabled: {
    opacity: 0.55,
  },
  reportButtonText: {
    color: colors.textOnAccent,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  reportActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  reportSecondaryButton: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  reportSecondaryButtonText: {
    color: colors.text,
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
  reportError: {
    color: "#C83F56",
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 10,
  },
});
