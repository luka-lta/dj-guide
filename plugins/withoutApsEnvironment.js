const { withEntitlementsPlist } = require('@expo/config-plugins');

/**
 * expo-notifications adds the `aps-environment` entitlement for remote push. The app only schedules local
 * reminders, which need no APNs, and the App Store profile has no Push Notifications capability, so the
 * entitlement would break the release build. Remove this plugin once remote push is introduced.
 */
module.exports = function withoutApsEnvironment(config) {
  return withEntitlementsPlist(config, entitlementsConfig => {
    delete entitlementsConfig.modResults['aps-environment'];
    return entitlementsConfig;
  });
};
