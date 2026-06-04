import { View, Text } from "react-native";
import { FileText, TrendingUp } from "lucide-react-native";
import { AppCard } from "./AppCard";
import { useTranslation } from "react-i18next";
import { formatMMK } from "@/lib/format";

interface SummaryCardProps {
  invoiceCount: number;
  totalRevenue: number;
}

export function SummaryCard({ invoiceCount, totalRevenue }: SummaryCardProps) {
  const { t } = useTranslation();
  return (
    <AppCard className="mx-4 mb-3 px-0">
      <View className="flex-row">
        <View className="flex-1 flex-row items-center justify-center border-r border-gray-100 py-2">
          <FileText size={20} color="#007AFF" strokeWidth={2.5} />
          <View className="ml-2">
            <Text className="text-xs text-gray-400">{t("totalInvoices")}</Text>
            <Text className="text-lg font-bold text-black">
              {invoiceCount}
            </Text>
          </View>
        </View>
        <View className="flex-1 flex-row items-center justify-center py-2">
          <TrendingUp size={20} color="#34C759" strokeWidth={2.5} />
          <View className="ml-2">
            <Text className="text-xs text-gray-400">{t("totalRevenue")}</Text>
            <Text className="text-lg font-bold text-black">
              {formatMMK(totalRevenue)}
            </Text>
          </View>
        </View>
      </View>
    </AppCard>
  );
}

export default SummaryCard;
