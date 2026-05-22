import React from "react";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from "@expo-google-fonts/nunito";
import { ActivityIndicator, StyleSheet, Text, TextInput, View } from "react-native";
import { Provider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { store } from "./src/app/store";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { fontFamily } from "./src/shared/constants/typography";
import { colors } from "./src/shared/theme";
import BibleVerseSplash from "./src/shared/components/BibleVerseSplash";
import { setVerseSession } from "./src/shared/state/verseSession";
import { VerseProvider } from "./src/shared/state/VerseProvider";

const textDefaults = Text as typeof Text & {
  defaultProps?: { style?: unknown; allowFontScaling?: boolean };
};
const textInputDefaults = TextInput as typeof TextInput & {
  defaultProps?: { style?: unknown; allowFontScaling?: boolean };
};

textDefaults.defaultProps = textDefaults.defaultProps ?? {};
textDefaults.defaultProps.allowFontScaling = false;
textDefaults.defaultProps.style = [{ fontFamily: fontFamily.regular }, textDefaults.defaultProps.style];

textInputDefaults.defaultProps = textInputDefaults.defaultProps ?? {};
textInputDefaults.defaultProps.allowFontScaling = false;
textInputDefaults.defaultProps.style = [{ fontFamily: fontFamily.regular }, textInputDefaults.defaultProps.style];

export default function App() {
  const [fontsLoaded] = useFonts({
    [fontFamily.regular]: Nunito_400Regular,
    [fontFamily.semibold]: Nunito_600SemiBold,
    [fontFamily.bold]: Nunito_700Bold,
    [fontFamily.extraBold]: Nunito_800ExtraBold,
  });

  const [ready, setReady] = React.useState(false);
  const VERSES = [
    {
      verse: "I can do all things through Christ who strengthens me.",
      reference: "Philippians 4:13",
    },
    {
      verse: "For I know the plans I have for you plans to prosper you and not to harm you, plans to give you hope and a future.",
      reference: "Jeremiah 29:11",
    },
    {
      verse: "The Lord is my shepherd; I shall not want.",
      reference: "Psalm 23:1",
    },
  ];

  const verse =
    VERSES[Math.floor(Math.random() * VERSES.length)];

  React.useEffect(() => {
    setVerseSession(verse);
  }, []);

  if (!ready) {
    return (
      <BibleVerseSplash
        onFinish={() => setReady(true)}
      />
    );
  }

  if (!fontsLoaded) {
    return (
      <SafeAreaProvider>
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <VerseProvider verse={verse}>
      <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <Provider store={store}>
            <StatusBar style="dark" />
            <RootNavigator />
          </Provider>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </VerseProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.appBackground,
  },
});
