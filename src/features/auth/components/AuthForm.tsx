import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

interface AuthFormProps {
  email: string;
  password: string;
  loading: boolean;
  submitLabel: string;
  error?: string | null;
  onChangeEmail: (value: string) => void;
  onChangePassword: (value: string) => void;
  onSubmit: () => void;
}

export function AuthForm({
  email,
  password,
  loading,
  submitLabel,
  error,
  onChangeEmail,
  onChangePassword,
  onSubmit,
}: AuthFormProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Email Address</Text>
      <TextInput
        value={email}
        onChangeText={onChangeEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="name@company.com"
        placeholderTextColor="#6E7699"
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        value={password}
        onChangeText={onChangePassword}
        secureTextEntry
        style={styles.input}
        autoCapitalize="none"
        placeholder="••••••••"
        placeholderTextColor="#6E7699"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.button} onPress={onSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#F5F6FF" /> : <Text style={styles.buttonText}>{submitLabel}</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  label: {
    color: "#C1C6E2",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },
  input: {
    backgroundColor: "#1A1D33",
    borderColor: "rgba(123,136,255,0.26)",
    borderWidth: 1,
    borderRadius: 14,
    color: "#F3F5FF",
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
  },
  error: {
    color: "#FF8FA3",
    marginTop: 6,
  },
  button: {
    marginTop: 12,
    backgroundColor: "#6366F1",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
  buttonText: {
    color: "#F4F6FF",
    fontSize: 18,
    fontWeight: "700",
  },
});

