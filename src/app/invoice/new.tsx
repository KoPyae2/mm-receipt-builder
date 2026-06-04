import { useState, useMemo, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import {
  ChevronLeft,
  Plus,
  Trash2,
  Banknote,
  Smartphone,
  Wifi,
  Building,
  Users,
  ChevronRight,
  Square,
  CheckSquare,
} from "lucide-react-native";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { generateId } from "@/lib/id";
import { useInvoiceStore } from "@/stores/invoiceStore";
import { useCustomerStore } from "@/stores/customerStore";
import { useTranslation } from "react-i18next";
import { formatMMK, formatPhone, isValidMyanmarPhone } from "@/lib/format";
import { lightHaptic, selectionHaptic } from "@/lib/haptics";
import { BlurHeader } from "@/components/BlurHeader";
import { AppCard } from "@/components/AppCard";
import { SegmentedControl } from "@/components/SegmentedControl";
import { SquircleButton } from "@/components/SquircleButton";
import { AppBottomSheet } from "@/components/AppBottomSheet";
import type { PaymentMethod } from "@/types";

const PAYMENT_OPTIONS: {
  value: PaymentMethod;
  icon: React.ElementType;
  color: string;
}[] = [
  { value: "cash", icon: Banknote, color: "#34C759" },
  { value: "kpay", icon: Smartphone, color: "#007AFF" },
  { value: "wavepay", icon: Wifi, color: "#FF9500" },
  { value: "bank_transfer", icon: Building, color: "#8E8E93" },
];

interface FormItem {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
}

export default function NewInvoice() {
  const router = useRouter();
  const { t } = useTranslation();
  const addInvoice = useInvoiceStore((s) => s.addInvoice);
  const searchCustomers = useCustomerStore((s) => s.searchCustomers);
  const addCustomer = useCustomerStore((s) => s.addCustomer);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [items, setItems] = useState<FormItem[]>([
    { id: generateId(), description: "", quantity: "1", unitPrice: "" },
  ]);
  const [discount, setDiscount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [paymentReference, setPaymentReference] = useState("");
  const [statusIndex, setStatusIndex] = useState(0);
  const [notes, setNotes] = useState("");
  const [saveCustomer, setSaveCustomer] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const paymentSheetRef = useRef<BottomSheetModal>(null);
  const customerSheetRef = useRef<BottomSheetModal>(null);

  const savedCustomers = useMemo(
    () => searchCustomers(""),
    [searchCustomers],
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum +
          (parseInt(item.quantity || "0", 10) || 0) *
            (parseInt(item.unitPrice || "0", 10) || 0),
        0,
      ),
    [items],
  );

  const total = useMemo(
    () => Math.max(0, subtotal - (parseInt(discount || "0", 10) || 0)),
    [subtotal, discount],
  );

  const markDirty = useCallback(() => {
    if (!hasChanges) setHasChanges(true);
  }, [hasChanges]);

  const stripNonDigits = (v: string) => v.replace(/\D/g, "");

  const handleBack = useCallback(() => {
    if (hasChanges) {
      Alert.alert(t("cancel"), t("discardConfirm"), [
        { text: t("cancel"), style: "cancel" },
        {
          text: t("delete"),
          style: "destructive",
          onPress: () => router.back(),
        },
      ]);
    } else {
      router.back();
    }
  }, [hasChanges, router, t]);

  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      { id: generateId(), description: "", quantity: "1", unitPrice: "" },
    ]);
    markDirty();
  };

  const removeItemRow = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
    markDirty();
  };

  const updateItem = (id: string, field: keyof FormItem, value: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
    markDirty();
  };

  const handlePhoneBlur = () => {
    if (customerPhone.trim()) {
      setCustomerPhone(formatPhone(customerPhone));
    }
  };

  const handleSave = () => {
    if (!customerName.trim()) {
      Alert.alert(t("validationRequired"), t("enterCustomerName"));
      return;
    }

    const validItems = items.filter(
      (item) =>
        item.description.trim() &&
        parseInt(item.quantity || "0", 10) > 0 &&
        parseInt(item.unitPrice || "0", 10) > 0,
    );

    if (validItems.length === 0) {
      Alert.alert(t("validationRequired"), t("enterDescription"));
      return;
    }

    const invoiceItems = validItems.map((item) => {
      const qty = parseInt(item.quantity, 10) || 0;
      const price = parseInt(item.unitPrice, 10) || 0;
      return {
        id: generateId(),
        description: item.description.trim(),
        quantity: qty,
        unitPrice: price,
        amount: qty * price,
      };
    });

    const computedSubtotal = invoiceItems.reduce(
      (sum, item) => sum + item.amount,
      0,
    );
    const computedDiscount = parseInt(discount || "0", 10) || 0;
    const computedTotal = Math.max(0, computedSubtotal - computedDiscount);

    lightHaptic();

    addInvoice({
      customerId: null,
      customerSnapshot: {
        name: customerName.trim(),
        phone: isValidMyanmarPhone(customerPhone)
          ? formatPhone(customerPhone)
          : customerPhone.trim(),
        address: customerAddress.trim() || undefined,
      },
      items: invoiceItems,
      subtotal: computedSubtotal,
      discount: computedDiscount,
      total: computedTotal,
      paymentMethod,
      paymentReference:
        paymentMethod !== "cash" && paymentReference.trim()
          ? paymentReference.trim()
          : undefined,
      notes: notes.trim() || undefined,
      status: statusIndex === 0 ? "paid" : "unpaid",
    });

    if (saveCustomer) {
      const existing = searchCustomers(customerName.trim());
      const exists = existing.some(
        (c) => c.name.toLowerCase() === customerName.trim().toLowerCase(),
      );
      if (!exists) {
        addCustomer({
          name: customerName.trim(),
          phone: isValidMyanmarPhone(customerPhone)
            ? formatPhone(customerPhone)
            : customerPhone.trim(),
          address: customerAddress.trim() || undefined,
          isArchived: false,
        });
      }
    }

    router.back();
  };

  const selectCustomer = (customer: (typeof savedCustomers)[number]) => {
    setCustomerName(customer.name);
    setCustomerPhone(customer.phone);
    setCustomerAddress(customer.address || "");
    markDirty();
    customerSheetRef.current?.dismiss();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-[#F2F2F7]"
    >
      <BlurHeader
        title={t("newInvoice")}
        leftAction={
          <Pressable onPress={handleBack} className="p-1">
            <ChevronLeft size={24} color="#007AFF" strokeWidth={2.5} />
          </Pressable>
        }
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Customer Section */}
        <View className="px-4 pt-4">
          <AppCard>
            <Text className="mb-3 text-sm font-semibold text-gray-400">
              {t("customerName").toUpperCase()}
            </Text>
            <TextInput
              value={customerName}
              onChangeText={(v) => {
                setCustomerName(v);
                markDirty();
              }}
              placeholder={t("enterCustomerName")}
              placeholderTextColor="#C7C7CC"
              className="mb-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-black"
            />
            <TextInput
              value={customerPhone}
              onChangeText={(v) => {
                setCustomerPhone(v);
                markDirty();
              }}
              onBlur={handlePhoneBlur}
              placeholder={t("enterPhone")}
              placeholderTextColor="#C7C7CC"
              keyboardType="phone-pad"
              className="mb-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-black"
            />
            <TextInput
              value={customerAddress}
              onChangeText={(v) => {
                setCustomerAddress(v);
                markDirty();
              }}
              placeholder={t("enterAddress")}
              placeholderTextColor="#C7C7CC"
              className="mb-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-black"
            />
            <Pressable
              onPress={() => {
                setSaveCustomer(!saveCustomer);
                selectionHaptic();
                markDirty();
              }}
              className="mb-3 flex-row items-center rounded-xl bg-gray-50 px-4 py-3"
            >
              {saveCustomer ? (
                <CheckSquare size={20} color="#007AFF" strokeWidth={2.5} />
              ) : (
                <Square size={20} color="#C7C7CC" strokeWidth={2.5} />
              )}
              <Text className="ml-2 text-sm text-black">
                {t("addToSavedCustomers")}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                selectionHaptic();
                customerSheetRef.current?.present();
              }}
              className="flex-row items-center justify-center rounded-xl bg-blue-50 py-2.5"
            >
              <Users size={16} color="#007AFF" strokeWidth={2.5} />
              <Text className="ml-1.5 text-sm font-semibold text-[#007AFF]">
                {t("fromSaved")}
              </Text>
            </Pressable>
          </AppCard>
        </View>

        {/* Items Section */}
        <View className="px-4 pt-3">
          <AppCard>
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-sm font-semibold text-gray-400">
                {t("items").toUpperCase()}
              </Text>
              <Pressable
                onPress={addItemRow}
                className="flex-row items-center rounded-full bg-blue-50 px-3 py-1.5"
              >
                <Plus size={14} color="#007AFF" strokeWidth={2.5} />
                <Text className="ml-1 text-xs font-semibold text-[#007AFF]">
                  {t("addItem")}
                </Text>
              </Pressable>
            </View>

            {items.map((item, index) => {
              const qty = parseInt(item.quantity || "0", 10) || 0;
              const price = parseInt(item.unitPrice || "0", 10) || 0;
              const amount = qty * price;

              return (
                <View
                  key={item.id}
                  className={`${
                    index > 0 ? "mt-3 border-t border-gray-100 pt-3" : ""
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs font-semibold text-gray-400">
                      #{index + 1}
                    </Text>
                    {items.length > 1 && (
                      <Pressable
                        onPress={() => removeItemRow(item.id)}
                        className="rounded-full bg-red-50 p-1.5"
                      >
                        <Trash2 size={14} color="#FF3B30" strokeWidth={2.5} />
                      </Pressable>
                    )}
                  </View>
                  <TextInput
                    value={item.description}
                    onChangeText={(v) => updateItem(item.id, "description", v)}
                    placeholder={t("enterDescription")}
                    placeholderTextColor="#C7C7CC"
                    className="mt-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-base text-black"
                  />
                  <View className="mt-2 flex-row gap-2">
                    <View className="flex-1">
                      <Text className="mb-1 text-xs text-gray-400">
                        {t("quantity")}
                      </Text>
                      <TextInput
                        value={item.quantity}
                        onChangeText={(v) =>
                          updateItem(item.id, "quantity", stripNonDigits(v))
                        }
                        placeholder="1"
                        placeholderTextColor="#C7C7CC"
                        keyboardType="numeric"
                        className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-base text-black"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="mb-1 text-xs text-gray-400">
                        {t("unitPrice")}
                      </Text>
                      <TextInput
                        value={item.unitPrice}
                        onChangeText={(v) =>
                          updateItem(item.id, "unitPrice", stripNonDigits(v))
                        }
                        placeholder="0"
                        placeholderTextColor="#C7C7CC"
                        keyboardType="numeric"
                        className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-base text-black"
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="mb-1 text-xs text-gray-400">
                        {t("amount")}
                      </Text>
                      <View className="items-end justify-center rounded-xl bg-gray-50 px-4 py-2.5">
                        <Text className="text-base font-semibold text-black">
                          {formatMMK(amount)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}

            {/* Totals */}
            <View className="mt-4 border-t border-gray-100 pt-3">
              <View className="flex-row justify-between py-1">
                <Text className="text-sm text-gray-400">{t("subtotal")}</Text>
                <Text className="text-sm font-semibold text-black">
                  {formatMMK(subtotal)}
                </Text>
              </View>
              <View className="flex-row items-center justify-between py-1">
                <Text className="text-sm text-gray-400">{t("discount")}</Text>
                <TextInput
                  value={discount}
                  onChangeText={(v) => {
                    setDiscount(stripNonDigits(v));
                    markDirty();
                  }}
                  placeholder="0"
                  placeholderTextColor="#C7C7CC"
                  keyboardType="numeric"
                  className="w-28 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-right text-sm text-black"
                />
              </View>
              <View className="mt-1 flex-row justify-between border-t border-gray-200 pt-2">
                <Text className="text-base font-bold text-black">
                  {t("total")}
                </Text>
                <Text className="text-lg font-bold text-black">
                  {formatMMK(total)}
                </Text>
              </View>
            </View>
          </AppCard>
        </View>

        {/* Payment Method Section */}
        <View className="px-4 pt-3">
          <AppCard>
            <Text className="mb-3 text-sm font-semibold text-gray-400">
              {t("paymentMethod").toUpperCase()}
            </Text>
            <Pressable
              onPress={() => {
                selectionHaptic();
                paymentSheetRef.current?.present();
              }}
              className="flex-row items-center rounded-xl border border-gray-200 bg-gray-50 px-4 py-3"
            >
              {(() => {
                const option = PAYMENT_OPTIONS.find(
                  (o) => o.value === paymentMethod,
                );
                if (!option) return null;
                const Icon = option.icon;
                return (
                  <>
                    <Icon size={20} color={option.color} strokeWidth={2.5} />
                    <Text className="ml-2 flex-1 text-base text-black">
                      {t(paymentMethod)}
                    </Text>
                    <ChevronRight size={18} color="#C7C7CC" strokeWidth={2.5} />
                  </>
                );
              })()}
            </Pressable>

            {paymentMethod !== "cash" && (
              <TextInput
                value={paymentReference}
                onChangeText={(v) => {
                  setPaymentReference(v);
                  markDirty();
                }}
                placeholder={t("paymentReference")}
                placeholderTextColor="#C7C7CC"
                className="mt-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-black"
              />
            )}
          </AppCard>
        </View>

        {/* Status + Notes */}
        <View className="px-4 pt-3">
          <AppCard>
            <Text className="mb-3 text-sm font-semibold text-gray-400">
              {t("status").toUpperCase()}
            </Text>
            <SegmentedControl
              options={[t("paid"), t("unpaid")]}
              selectedIndex={statusIndex}
              onChange={(index) => {
                setStatusIndex(index);
                markDirty();
              }}
            />
            <TextInput
              value={notes}
              onChangeText={(v) => {
                setNotes(v);
                markDirty();
              }}
              placeholder={t("notes")}
              placeholderTextColor="#C7C7CC"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              className="mt-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-black"
              style={{ minHeight: 80 }}
            />
          </AppCard>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View className="absolute bottom-0 left-0 right-0 border-t border-gray-200 bg-[#F2F2F7]/95 px-4 py-3">
        <SquircleButton onPress={handleSave} variant="primary">
          {t("saveInvoice")}
        </SquircleButton>
      </View>

      {/* Payment Method Bottom Sheet */}
      <AppBottomSheet ref={paymentSheetRef} snapPoints={["40%"]}>
        <View className="px-4">
          <Text className="mb-3 text-center text-sm font-semibold text-gray-400">
            {t("selectPayment")}
          </Text>
          {PAYMENT_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = option.value === paymentMethod;
            return (
              <Pressable
                key={option.value}
                onPress={() => {
                  setPaymentMethod(option.value);
                  markDirty();
                  paymentSheetRef.current?.dismiss();
                }}
                className={`mb-2 flex-row items-center rounded-xl px-4 py-3.5 ${
                  isSelected ? "bg-blue-50" : "bg-white"
                }`}
              >
                <Icon size={22} color={option.color} strokeWidth={2.5} />
                <Text
                  className={`ml-3 flex-1 text-base font-medium ${
                    isSelected ? "text-[#007AFF]" : "text-black"
                  }`}
                >
                  {t(option.value)}
                </Text>
                {isSelected && (
                  <View className="h-3 w-3 rounded-full bg-[#007AFF]" />
                )}
              </Pressable>
            );
          })}
        </View>
      </AppBottomSheet>

      {/* Saved Customers Bottom Sheet */}
      <AppBottomSheet ref={customerSheetRef} snapPoints={["50%", "90%"]}>
        <View className="px-4">
          <Text className="mb-3 text-center text-sm font-semibold text-gray-400">
            {t("savedCustomers")}
          </Text>
          {savedCustomers.length === 0 ? (
            <Text className="py-8 text-center text-gray-400">
              {t("noCustomers")}
            </Text>
          ) : (
            savedCustomers.map((customer) => (
              <Pressable
                key={customer.id}
                onPress={() => selectCustomer(customer)}
                className="mb-2 rounded-xl bg-white px-4 py-3.5"
              >
                <Text className="text-base font-semibold text-black">
                  {customer.name}
                </Text>
                <Text className="mt-0.5 text-sm text-gray-400">
                  {customer.phone}
                </Text>
                {customer.address ? (
                  <Text className="mt-0.5 text-xs text-gray-300">
                    {customer.address}
                  </Text>
                ) : null}
              </Pressable>
            ))
          )}
        </View>
      </AppBottomSheet>
    </KeyboardAvoidingView>
  );
}
