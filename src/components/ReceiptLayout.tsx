import { View, Text, Image } from "react-native";
import {
  Banknote,
  Smartphone,
  Wifi,
  Building,
  Circle,
} from "lucide-react-native";
import type { Invoice, BusinessProfile, PaymentMethod } from "@/types";
import { formatMMK, formatDateDDMMYYYY } from "@/lib/format";
import { useTranslation } from "react-i18next";

interface ReceiptLayoutProps {
  invoice: Invoice;
  profile: BusinessProfile;
}

const PAYMENT_ICONS: Record<
  PaymentMethod,
  { icon: React.ElementType; color: string }
> = {
  cash: { icon: Banknote, color: "#34C759" },
  kpay: { icon: Smartphone, color: "#007AFF" },
  wavepay: { icon: Wifi, color: "#FF9500" },
  bank_transfer: { icon: Building, color: "#8E8E93" },
};

const STATUS_COLORS: Record<Invoice["status"], string> = {
  paid: "#34C759",
  unpaid: "#FF9500",
  cancelled: "#8E8E93",
};

export function ReceiptLayout({ invoice, profile }: ReceiptLayoutProps) {
  const { t } = useTranslation();
  const paymentIcon = PAYMENT_ICONS[invoice.paymentMethod];
  const PaymentIcon = paymentIcon.icon;

  return (
    <View
      className="bg-white px-6 py-8"
      style={{ width: "100%" }}
      collapsable={false}
    >
      {/* Business Header */}
      <View className="mb-6 items-center border-b border-gray-200 pb-4">
        {profile.logoUri ? (
          <Image
            source={{ uri: profile.logoUri }}
            className="mb-2 h-16 w-16 rounded-xl"
            resizeMode="contain"
          />
        ) : null}
        <Text className="text-xl font-bold text-black">
          {profile.name || t("appName")}
        </Text>
        {profile.phone ? (
          <Text className="mt-1 text-sm text-gray-500">{profile.phone}</Text>
        ) : null}
        {profile.address ? (
          <Text className="text-sm text-gray-400">{profile.address}</Text>
        ) : null}
        {profile.socialMedia ? (
          <Text className="text-sm text-blue-500">{profile.socialMedia}</Text>
        ) : null}
      </View>

      {/* Invoice Info */}
      <View className="mb-4 flex-row justify-between">
        <View className="flex-1">
          <Text className="text-xs text-gray-400">{t("invoiceNumber")}</Text>
          <Text className="text-base font-semibold text-black">
            {invoice.invoiceNumber}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-xs text-gray-400">{t("date")}</Text>
          <Text className="text-base text-black">
            {formatDateDDMMYYYY(invoice.issuedAt)}
          </Text>
        </View>
      </View>

      {/* Customer Info */}
      <View className="mb-4 rounded-xl bg-gray-50 p-3">
        <Text className="text-xs text-gray-400">{t("customerName")}</Text>
        <Text className="text-base font-semibold text-black">
          {invoice.customerSnapshot.name || t("walkInCustomer")}
        </Text>
        {invoice.customerSnapshot.phone ? (
          <Text className="text-sm text-gray-500">
            {invoice.customerSnapshot.phone}
          </Text>
        ) : null}
        {invoice.customerSnapshot.address ? (
          <Text className="text-sm text-gray-400">
            {invoice.customerSnapshot.address}
          </Text>
        ) : null}
      </View>

      {/* Items Table */}
      <View className="mb-4">
        <View className="flex-row border-b-2 border-gray-900 pb-2">
          <Text className="flex-[3] text-xs font-bold text-gray-500">
            {t("description").toUpperCase()}
          </Text>
          <Text className="flex-1 text-center text-xs font-bold text-gray-500">
            {t("qty")}
          </Text>
          <Text className="flex-[1.5] text-right text-xs font-bold text-gray-500">
            {t("price")}
          </Text>
          <Text className="flex-[1.5] text-right text-xs font-bold text-gray-500">
            {t("amt")}
          </Text>
        </View>
        {invoice.items.map((item) => (
          <View
            key={item.id}
            className="flex-row border-b border-gray-100 py-2.5"
          >
            <Text className="flex-[3] text-sm text-black" numberOfLines={2}>
              {item.description}
            </Text>
            <Text className="flex-1 text-center text-sm text-black">
              {item.quantity}
            </Text>
            <Text className="flex-[1.5] text-right text-sm text-black">
              {formatMMK(item.unitPrice)}
            </Text>
            <Text className="flex-[1.5] text-right text-sm text-black">
              {formatMMK(item.amount)}
            </Text>
          </View>
        ))}
      </View>

      {/* Totals */}
      <View className="mb-4 border-t border-gray-200 pt-3">
        <View className="mb-1 flex-row justify-between">
          <Text className="text-sm text-gray-500">{t("subtotal")}</Text>
          <Text className="text-sm text-black">
            {formatMMK(invoice.subtotal)}
          </Text>
        </View>
        {invoice.discount > 0 && (
          <View className="mb-1 flex-row justify-between">
            <Text className="text-sm text-gray-500">{t("discount")}</Text>
            <Text className="text-sm text-red-500">
              −{formatMMK(invoice.discount)}
            </Text>
          </View>
        )}
        <View className="flex-row justify-between border-t border-gray-300 pt-2">
          <Text className="text-base font-bold text-black">{t("total")}</Text>
          <Text className="text-lg font-bold text-black">
            {formatMMK(invoice.total)}
          </Text>
        </View>
      </View>

      {/* Payment Method */}
      <View className="mb-3 flex-row items-center rounded-xl bg-gray-50 px-3 py-2.5">
        <PaymentIcon size={18} color={paymentIcon.color} strokeWidth={2.5} />
        <Text className="ml-2 text-sm font-semibold text-black">
          {t(invoice.paymentMethod)}
        </Text>
        {invoice.paymentReference ? (
          <Text className="ml-2 text-sm text-gray-400">
            ({invoice.paymentReference})
          </Text>
        ) : null}
        <View className="ml-auto flex-row items-center">
          <Circle
            size={8}
            color={STATUS_COLORS[invoice.status]}
            fill={STATUS_COLORS[invoice.status]}
            strokeWidth={0}
          />
          <Text
            className="ml-1 text-xs font-medium"
            style={{ color: STATUS_COLORS[invoice.status] }}
          >
            {t(invoice.status)}
          </Text>
        </View>
      </View>

      {/* Notes */}
      {invoice.notes ? (
        <View className="mb-4 rounded-xl bg-gray-50 p-3">
          <Text className="text-xs text-gray-400">{t("notes")}</Text>
          <Text className="mt-0.5 text-sm text-gray-600">{invoice.notes}</Text>
        </View>
      ) : null}

      {/* Footer */}
      <View className="mt-4 items-center border-t border-gray-200 pt-4">
        <Text className="text-sm text-gray-400">
          ဝယ်ယူအားပေးမှုကို ကျေးဇူးတင်ပါသည်။
        </Text>
        <Text className="text-xs text-gray-300">{t("thankYou")}</Text>
      </View>
    </View>
  );
}

export default ReceiptLayout;
