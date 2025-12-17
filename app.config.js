export default {
  name: "LinguaOffline",
  slug: "linguaoffline",
  version: "1.0.0",

  cli: {
    appVersionSource: "local"
  },

  platforms: ["ios", "android", "web"],

  assetBundlePatterns: [
    "**/*",
    "BackendServer.js" // Include backend server in build for reference/documentation
  ],

  icon: "./assets/icon.png",

  splash: {
    image: "./assets/splash.png",
    resizeMode: "contain",
    backgroundColor: "#ffffff"
  },

  plugins: [
    [
      "expo-build-properties",
      {
        android: {
          // ✅ REQUIRED FOR COMPOSE / EXPO SDK 54
          compileSdkVersion: 35,
          targetSdkVersion: 35
        },
        ios: {
          deploymentTarget: "15.1"
        }
      }
    ]
  ],

  android: {
    package: "com.yotchebjean.linguaoffline"
  },

  extra: {
    eas: {
      projectId: "0755cb8c-2c96-4af7-9c07-6569061f3ca5"
    }
  },

  runtimeVersion: "1.0.0",

  updates: {
    enabled: true
  }
};
