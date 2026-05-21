const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const defaultResolveRequest = config.resolver.resolveRequest;
const forcedCommonJsEntries = {
  "@supabase/supabase-js": require.resolve("@supabase/supabase-js/dist/index.cjs"),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (forcedCommonJsEntries[moduleName]) {
    return {
      filePath: forcedCommonJsEntries[moduleName],
      type: "sourceFile",
    };
  }

  if (moduleName === "react-native-svg") {
    return {
      filePath: require.resolve("react-native-svg/lib/commonjs/index.js"),
      type: "sourceFile",
    };
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
