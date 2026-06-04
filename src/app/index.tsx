import { useState, useMemo, useCallback } from "react";
import { View, FlatList, RefreshControl, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Settings, Plus } from "lucide-react-native";
import { useInvoiceStore } from "@/stores/invoiceStore";
import { useTranslation } from "react-i18next";
import { destructiveHaptic } from "@/lib/haptics";
import { BlurHeader } from "@/components/BlurHeader";
import { SearchBar } from "@/components/SearchBar";
import { SummaryCard } from "@/components/SummaryCard";
import { InvoiceCard } from "@/components/InvoiceCard";
import { SwipeableRow } from "@/components/SwipeableRow";
import { EmptyState } from "@/components/EmptyState";
import { SquircleButton } from "@/components/SquircleButton";

export default function Home() {
  const router = useRouter();
  const { t } = useTranslation();
  const invoices = useInvoiceStore((s) => s.invoices);
  const deleteInvoice = useInvoiceStore((s) => s.deleteInvoice);

  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.customerSnapshot.name.toLowerCase().includes(q) ||
        inv.invoiceNumber.toLowerCase().includes(q),
    );
  }, [invoices, searchQuery]);

  const { invoiceCount, totalRevenue } = useMemo(() => {
    const count = invoices.length;
    const total = invoices.reduce((sum, inv) => sum + inv.total, 0);
    return { invoiceCount: count, totalRevenue: total };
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
