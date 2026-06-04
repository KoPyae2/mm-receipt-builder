import { useState, useMemo, useCallback } from "react";
import { View, FlatList, RefreshControl, Alert, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Settings, Plus } from "lucide-react-native";
import { useInvoiceStore } from "@/stores/invoiceStore";
import { useTranslation } from "react-i18next";
import { selectionHaptic, destructiveHaptic } from "@/lib/haptics";
import { BlurHeader } from "@/components/BlurHeader";
import { SearchBar } from "@/components/SearchBar";
import { SummaryCard } from "@/components/SummaryCard";
import { InvoiceCard } from "@/components/InvoiceCard";
import { SwipeableRow } from "@/components/SwipeableRow";
import { EmptyState } from "@/components/EmptyState";
import { SquircleButton } from "@/components/SquircleButton";

type FilterStatus = "all" | "paid" | "unpaid";

export default function Home() {
  const router = useRouter();
  const { t } = useTranslation();
  const invoices = useInvoiceStore((s) => s.invoices);
  const deleteInvoice = useInvoiceStore((s) => s.deleteInvoice);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [refreshing, setRefreshing] = useState(false);

  const filteredInvoices = useMemo(() => {
    let result = invoices;

    if (filterStatus !== "all") {
      result = result.filter((inv) => inv.status === filterStatus);
    }

    const q = searchQuery.toLowerCase().trim();
    if (q) {
      result = result.filter(
        (inv) =>
          inv.customerSnapshot.name.toLowerCase().includes(q) ||
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.notes?.toLowerCase().includes(q),
      );
    }

    return result;
  }, [invoices, searchQuery, filterStatus]);

  const { invoiceCount, totalRevenue } = useMemo(() => {
    const paidInvoices = invoices.filter((inv) => inv.status === "paid");
    return {
      invoiceCount: invoices.length,
      totalRevenue: paidInvoices.reduce((sum, inv) => sum + inv.total, 0),
    };
  }, [invoices]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 300);
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      destructiveHaptic();
      Alert.alert(t("delete"), t("deleteConfirm"), [
        { text: t("cancel"), style: "cancel" },
        {
          text: t("delete"),
          style: "destructive",
          onPress: () => deleteInvoice(id),
        },
      ]);
    },
    [deleteInvoice, t],
  );

  return (
    <View className="flex-1 bg-[#F2F2F7]">
      <BlurHeader
        title={t("invoices")}
        rightAction={
          <SquircleButton
            variant="secondary"
            onPress={() => router.push("/settings")}
            icon={<Settings size={20} color="#007AFF" strokeWidth={2.5} />}
            className="h-10 w-10 rounded-full p-0"
          />
        }
      />

      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      <View className="mx-4 mb-3 flex-row gap-2">
        {(["all", "paid", "unpaid"] as FilterStatus[]).map((status) => {
          const isActive = filterStatus === status;
          return (
            <TouchableOpacity
              key={status}
              activeOpacity={0.7}
              onPress={() => {
                selectionHaptic();
                setFilterStatus(status);
              }}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 9999,
                paddingVertical: 10,
                paddingHorizontal: 16,
                backgroundColor: isActive ? "#FFFFFF" : "transparent",
                shadowColor: isActive ? "#000" : "transparent",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: isActive ? 2 : 0,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: isActive ? "#007AFF" : "#8E8E93",
                }}
              >
                {t(status)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {invoices.length > 0 && (
        <SummaryCard
          invoiceCount={invoiceCount}
          totalRevenue={totalRevenue}
        />
      )}

      <FlatList
        data={filteredInvoices}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SwipeableRow onDelete={() => handleDelete(item.id)}>
            <InvoiceCard
              invoice={item}
              onPress={() => router.push(`/invoice/${item.id}`)}
            />
          </SwipeableRow>
        )}
        ListEmptyComponent={<EmptyState />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#007AFF"
          />
        }
        contentContainerStyle={
          filteredInvoices.length === 0
            ? { flex: 1 }
            : { paddingBottom: 100 }
        }
        showsVerticalScrollIndicator={false}
      />

      <SquircleButton
        variant="primary"
        onPress={() => router.push("/invoice/new")}
        icon={
          <View className="h-6 w-6 items-center justify-center">
            <Plus size={24} color="white" strokeWidth={2.5} />
          </View>
        }
        className="absolute bottom-6 right-6 h-14 w-14 rounded-full p-0 shadow-lg"
      />
    </View>
  );
}
