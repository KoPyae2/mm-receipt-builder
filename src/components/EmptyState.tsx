import { View, Text } from "react-native";
import { FileText } from "lucide-react-native";
import { t } from "@/lib/i18n";

export function EmptyState() {
  return (
    <View className="flex-1 items-center justify-center px-8 py-20">
      <View className="mb-6 h-20 w-20 items-center justify-center rounded-full bg-gray-100">
        <FileText size={36} color="#C7C7CC" strokeWidth={1.5} />
      </View>
      <Text className="text-center text-lg font-semibold text-gray-400">
        {t("noInvoices")}
      </Text>
      <Text className="mt-1 text-center text-sm text-gray-300">
        {t("createFirst")}
      </Text>
    </View>
  );
}

export default EmptyState;
