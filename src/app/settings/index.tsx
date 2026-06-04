import { View, ScrollView, Pressable, Alert } from "react-native";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Store,
  Globe,
  Info,
  Upload,
  Download,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { BlurHeader } from "@/components/BlurHeader";
import { GroupedList, GroupedListRow } from "@/components/GroupedList";
import { SegmentedControl } from "@/components/SegmentedControl";
import { useBusinessStore } from "@/stores/businessStore";
import { selectionHaptic } from "@/lib/haptics";

export default function Settings() {
  const router = useRouter();
  const { t } = useTranslation();
  const setLocaleState = useBusinessStore((s) => s.setLocaleState);

  const handleLocaleChange = (index: number) => {
    selectionHaptic();
    setLocaleState(index === 0 ? "en" : "my");
  };

  const locale = useBusinessStore((s) => s.locale);
  const localeIndex = locale === "en" ? 0 : 1;

  return (
    <View className="flex-1 bg-[#F2F2F7]">
      <BlurHeader
        title={t("settings")}
        leftAction={
          <Pressable onPress={() => router.back()} className="p-1">
            <ChevronLeft size={24} color="#007AFF" strokeWidth={2.5} />
          </Pressable>
        }
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <GroupedList>
          <GroupedListRow
            icon={<Store size={20} color="#007AFF" strokeWidth={2.5} />}
            label={t("businessProfile")}
            value={t("profileDescription")}
            onPress={() => router.push("/settings/profile")}
          />
          <GroupedListRow
            icon={<Globe size={20} color="#34C759" strokeWidth={2.5} />}
            label={t("language")}
            value={t("languageDescription")}
            showChevron={false}
            isLast
          />
        </GroupedList>
        <View className="mx-4 mb-4">
          <View className="mx-4 mt-3">
            <SegmentedControl
              options={[t("english"), t("burmese")]}
              selectedIndex={localeIndex}
              onChange={handleLocaleChange}
            />
          </View>
        </View>

        <GroupedList>
          <GroupedListRow
            icon={<Upload size={20} color="#FF9500" strokeWidth={2.5} />}
            label={t("backupExport")}
            value={t("backupDescription")}
            onPress={() =>
              Alert.alert(t("backupExport"), t("comingSoon"))
            }
          />
          <GroupedListRow
            icon={<Download size={20} color="#5856D6" strokeWidth={2.5} />}
            label={t("backupImport")}
            value={t("restoreDescription")}
            onPress={() =>
              Alert.alert(t("backupImport"), t("comingSoon"))
            }
            isLast
          />
        </GroupedList>

        <GroupedList>
          <GroupedListRow
            icon={<Info size={20} color="#8E8E93" strokeWidth={2.5} />}
            label={t("about")}
            value="Receipt Maker v1.0"
            showChevron={false}
            isLast
          />
        </GroupedList>
      </ScrollView>
    </View>
  );
}
