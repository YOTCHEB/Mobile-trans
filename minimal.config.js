export default {
  name: "LinguaOffline",
  slug: "linguaoffline",
  version: "1.0.0",
  cli: {
    appVersionSource: "remote"
  },

  // Essential configuration only for bare workflow
  platforms: ["ios", "android", "web"],

  extra: {
    eas: {
      projectId: "9c64d41c-74ab-4c0e-9312-9de5eb9a2dad"
    }
  },

  // Updates configuration
  updates: {
    url: "https://u.expo.dev/9c64d41c-74ab-4c0e-9312-9de5eb9a2dad"
  },

  runtimeVersion: "1.0.0"
};