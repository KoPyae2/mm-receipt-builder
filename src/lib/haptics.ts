import * as Haptics from "expo-haptics";

export const selectionHaptic = () => Haptics.selectionAsync();
export const lightHaptic = () =>
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
export const destructiveHaptic = () =>
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
