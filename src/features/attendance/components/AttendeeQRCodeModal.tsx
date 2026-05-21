import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import QRCode from "react-native-qrcode-svg";

interface Props {
  visible: boolean;
  onClose: () => void;
  qrValue: string;
  attendeeName: string;
}

export function AttendeeQRCodeModal({
  visible,
  onClose,
  qrValue,
  attendeeName,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>
            {attendeeName}
          </Text>

          <QRCode
            value={qrValue}
            size={240}
          />

          <Text style={styles.subtitle}>
            Present this QR during attendance scanning
          </Text>

          <Pressable
            onPress={onClose}
            style={styles.button}
          >
            <Text style={styles.buttonText}>
              Close
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  container: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
  },

  subtitle: {
    marginTop: 20,
    textAlign: "center",
    color: "#666",
  },

  button: {
    marginTop: 24,
    backgroundColor: "#111",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});