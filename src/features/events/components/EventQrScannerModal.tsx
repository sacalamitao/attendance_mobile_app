import React from "react";
import { MaterialIcons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { fontFamily } from "../../../shared/constants/typography";

interface EventQrScannerModalProps {
  errorMessage?: string | null;
  loading: boolean;
  onClose: () => void;
  onSubmit: (qrcode: string) => void;
  visible: boolean;
}

export function EventQrScannerModal({ errorMessage, loading, onClose, onSubmit, visible }: EventQrScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [qrcode, setQrcode] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [scanned, setScanned] = React.useState(false);

  React.useEffect(() => {
    if (!visible) {
      setQrcode("");
      setFormError(null);
      setScanned(false);
    }
  }, [visible]);

  React.useEffect(() => {
    if (visible && permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission, visible]);

  const submit = () => {
    const trimmedCode = qrcode.trim();
    if (!trimmedCode) {
      setFormError("Enter or scan a QR code.");
      return;
    }

    setFormError(null);
    onSubmit(trimmedCode);
  };

  const hasCameraAccess = Boolean(permission?.granted);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Scan QR</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialIcons name="close" size={22} color="#D7D3E8" />
            </Pressable>
          </View>

          {hasCameraAccess ? (
            <CameraView
              barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
              onBarcodeScanned={
                scanned
                  ? undefined
                  : ({ data }) => {
                      setScanned(true);
                      setQrcode(data);
                      onSubmit(data);
                    }
              }
              style={styles.scannerFrame}
            >
              <View style={styles.scannerOverlay}>
                <View style={styles.scannerCorners} />
              </View>
            </CameraView>
          ) : (
            <View style={styles.scannerFrame}>
              <MaterialIcons name="qr-code-scanner" size={54} color="#C9C2FF" />
              <Text style={styles.scannerText}>Camera permission is required to scan QR codes.</Text>
              <Pressable onPress={requestPermission} style={styles.permissionButton}>
                <Text style={styles.permissionButtonText}>Allow Camera</Text>
              </Pressable>
            </View>
          )}

          <TextInput
            value={qrcode}
            onChangeText={setQrcode}
            placeholder="Paste or enter QR code"
            placeholderTextColor="#777287"
            autoCapitalize="none"
            style={styles.input}
          />

          {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

          <Pressable disabled={loading} onPress={submit} style={[styles.button, loading && styles.buttonDisabled]}>
            <Text style={styles.buttonText}>{loading ? "Scanning..." : "Add Attendance"}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.68)",
    padding: 18,
    justifyContent: "center",
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.16)",
    backgroundColor: "#181824",
    padding: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    color: "#F0EDF8",
    fontFamily: fontFamily.extraBold,
    fontSize: 20,
  },
  scannerFrame: {
    minHeight: 168,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(201,194,255,0.16)",
    backgroundColor: "#11101A",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 12,
    overflow: "hidden",
  },
  scannerOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.12)",
  },
  scannerCorners: {
    width: 154,
    height: 154,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#C9C2FF",
  },
  scannerText: {
    color: "#918BA1",
    fontFamily: fontFamily.semibold,
    fontSize: 12,
  },
  input: {
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: "#211F2D",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    color: "#F2EEF9",
    fontFamily: fontFamily.semibold,
    fontSize: 13,
    paddingHorizontal: 12,
  },
  errorText: {
    color: "#FFAD89",
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 10,
  },
  permissionButton: {
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(124,120,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  permissionButtonText: {
    color: "#C9C2FF",
    fontFamily: fontFamily.extraBold,
    fontSize: 11,
  },
  button: {
    height: 48,
    borderRadius: 12,
    backgroundColor: "#615BFF",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonText: {
    color: "#FFFFFF",
    fontFamily: fontFamily.extraBold,
    fontSize: 13,
  },
});
