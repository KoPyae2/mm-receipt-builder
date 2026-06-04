import { View, Text } from "react-native";
import { Circle } from "lucide-react-native";
import { AppCard } from "./AppCard";
import type { Invoice } from "@/types";
import { formatMMK, formatDateDDMMYYYY } from "@/lib/format";
import { useTranslation } from "react-i18next";

interface InvoiceCardProps {
  invoice: Invoice;
  onPress: () => void;
}

const statusConfig: Record<
  Invoice["status"],
  { color: string; labelKey: string }
> = {
  paid: { color: "#34C759", labelKey: "paid" },
  unpaid: { color: "#FF9500", labelKey: "unpaid" },
  cancelled: { color: "#8E8E93", labelKey: "cancelled" },
};

export function InvoiceCard({ invoice, onPress }: InvoiceCardProps) {
  const { t } = useTranslation();
  const status = statusConfig[invoice.status];
  const customerName = invoice.customerSnapshot.name || t("walkInCustomer");
  const formattedTotal = formatMMK(invoice.total);

  return (
    <AppCard className="mb-3" onPress={onPress}>
      <View className="flex-row items-center justify-between">
        <View className="flex-1 mr-3">
          <Text className="text-base font-semibold text-black" numberOfLines={1}>
            {customerName}
          </Text>
          <Text className="mt-0.5 text-xs text-gray-400">
            {invoice.invoiceNumber} · {formatDateDDMMYYYY(invoice.issuedAt)}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-lg font-bold text-black">
            {formattedTotal}
          </Text>
          <View className="mt-0.5 flex-row items-center">
            <Circle
              size={8}
              color={status.color}
              fill={status.color}
              strokeWidth={0}
            />
            <Text
              className="ml-1 text-xs font-medium"
              style={{ color: status.color }}
            >
              {t(status.labelKey)}
            </Text>
          </View>
        </View>
      </View>
    </AppCard>
  );
}

export default InvoiceCard;
