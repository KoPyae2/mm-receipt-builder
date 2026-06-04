import { View, Text } from "react-native";
import { t } from "@/lib/i18n";

export default function Settings() {
  return (
    <View className="flex-1 items-center justify-center bg-[#F2F2F7]">
      <Text className="text-gray-400">{t("settings")} — Coming Soon</Text>
    </View>
  );
}
