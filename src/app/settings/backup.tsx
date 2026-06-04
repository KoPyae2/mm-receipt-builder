import { useState } from "react";
import { View, ScrollView, Pressable, Alert, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft, Upload, Download } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { BlurHeader } from "@/components/BlurHeader";
import { AppCard } from "@/components/AppCard";
import { SquircleButton } from "@/components/SquircleButton";
import { useInvoiceStore } from "@/stores/invoiceStore";
import { useCustomerStore } from "@/stores/customerStore";
import { useBusinessStore } from "@/stores/businessStore";
import { lightHaptic } from "@/lib/haptics";

interface BackupData {
  version: number;
  exportedAt: string;
  invoices: ReturnType<typeof useInvoiceStore.getState>["invoices"];
  nextInvoiceNumber: number;
  customers: ReturnType<typeof useCustomerStore.getState>["customers"];
  business: {
    profile: ReturnType<typeof useBusinessStore.getState>["profile"];
    locale: ReturnType<typeof useBusinessStore.getState>["locale"];
  };
}

export default function Backup() {
  const router = useRouter();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      lightHaptic();
      const invoiceState = useInvoiceStore.getState();
      const customerState = useCustomerStore.getState();
      const businessState = useBusinessStore.getState();

      const backup: BackupData = {
        version: 1,
        exportedAt: new Date().toISOString(),
        invoices: invoiceState.invoices,
        nextInvoiceNumber: invoiceState.nextInvoiceNumber,
        customers: customerState.customers,
        business: {
          profile: businessState.profile,
          locale: businessState.locale,
        },
      };

      const json = JSON.stringify(backup, null, 2);
      const fileName = `receipt-maker-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, json);
      await Sharing.shareAsync(fileUri, {
        mimeType: "application/json",
        dialogTitle: t("backupExport"),
      });

      Alert.alert(t("backupExport"), t("exportSuccess"));
    } catch {
      Alert.alert(t("error"), t("saveFailed"));
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    try {
      lightHaptic();

      const result = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

      if (!result.granted) {
        Alert.alert(t("noFileSelected"));
        return;
      }

      const files = await FileSystem.StorageAccessFramework.readDirectoryAsync(
        result.directoryUri,
      );
      const jsonFile = files.find((f) => f.endsWith(".json"));

      if (!jsonFile) {
        Alert.alert(t("invalidBackup"), t("noFileSelected"));
        return;
      }

      const fileUri = `${result.directoryUri}%2F${jsonFile}`;
      const content = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      let data: BackupData;
      try {
        data = JSON.parse(content);
      } catch {
        Alert.alert(t("error"), t("invalidBackup"));
        return;
      }

      if (!data.invoices || !data.customers || !data.business) {
        Alert.alert(t("error"), t("invalidBackup"));
        return;
      }

      const invoiceCount = data.invoices.length;
      const customerCount = data.customers.length;

      Alert.alert(
        t("backupImport"),
        `${t("importConfirm")}\n\n${t("backupSummary")
          .replace("{{invoices}}", String(invoiceCount))
          .replace("{{customers}}", String(customerCount))}`,
        [
          { text: t("cancel"), style: "cancel" },
          {
            text: t("restore"),
            style: "destructive",
            onPress: async () => {
              setLoading(true);
              try {
                useInvoiceStore.setState({
                  invoices: data.invoices,
                  nextInvoiceNumber: data.nextInvoiceNumber ?? data.invoices.length + 1,
                });
                useCustomerStore.setState({
                  customers: data.customers,
                });
                useBusinessStore.setState({
                  profile: data.business.profile,
                  locale: data.business.locale,
                });

                Alert.alert(t("backupImport"), t("importSuccess"));
              } catch {
                Alert.alert(t("error"), t("saveFailed"));
              } finally {
                setLoading(false);
              }
            },
          },
        ],
      );
    } catch {
      Alert.alert(t("error"), t("saveFailed"));
    }
  };

  return (
    <View className="flex-1 bg-[#F2F2F7]">
      <BlurHeader
        title={t("backup")}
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
        <AppCard className="mx-4 mt-4">
          {loading ? (
            <View className="items-center py-8">
              <ActivityIndicator size="large" color="#007AFF" />
            </View>
          ) : (
            <View className="gap-4">
              <SquircleButton
                variant="primary"
                onPress={handleExport}
                icon={<Upload size={18} color="white" strokeWidth={2.5} />}
              >
                {t("backupExport")}
              </SquircleButton>
              <SquircleButton
                variant="secondary"
                onPress={handleImport}
                icon={<Download size={18} color="#007AFF" strokeWidth={2.5} />}
              >
                {t("backupImport")}
              </SquircleButton>
            </View>
          )}
        </AppCard>
      </ScrollView>
    </View>
  );
}
