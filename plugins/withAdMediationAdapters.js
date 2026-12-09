const { withAppBuildGradle } = require('@expo/config-plugins');

const MARKER = '// withAdMediationAdapters';

/**
 * AdMob mediation adapters for Android. expo-build-properties 57 has no option for extra Gradle
 * dependencies, so they are added to app/build.gradle here. The iOS counterparts are the
 * GoogleMobileAdsMediation* pods in app.json.
 *
 * Versions are pinned to adapters built against play-services-ads 25.4.0, the version that
 * react-native-google-mobile-ads currently ships. Newer adapters pull in 25.5.0.
 */
const ADAPTERS = [
  'com.google.ads.mediation:unity:4.20.1.0',
  // The Unity adapter does not pull in the Unity Ads SDK itself; its version must match the adapter.
  'com.unity3d.ads:unity-ads:4.20.1',
  // Liftoff Monetize (formerly Vungle)
  'com.google.ads.mediation:vungle:7.7.8.1',
];

const SNIPPET = `
${MARKER}
dependencies {
${ADAPTERS.map((adapter) => `  implementation '${adapter}'`).join('\n')}
}
`;

module.exports = function withAdMediationAdapters(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.contents.includes(MARKER)) return config;
    config.modResults.contents += SNIPPET;
    return config;
  });
};
