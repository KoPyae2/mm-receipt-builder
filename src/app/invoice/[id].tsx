import { useRef, useState } from "react";
import { View, Text, ScrollView, Pressable, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ChevronLeft, Share2, Download } from "lucide-react-native";
import ViewShot from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { Asset, requestPermissionsAsync } from "expo-media-library";
import { BlurHeader } from "@/components/BlurHeader";
import { SquircleButton } from "@/components/SquircleButton";
import { ReceiptLayout } from "@/components/ReceiptLayout";
import { useInvoiceStore } from "@/stores/invoiceStore";
import { useBusinessStore } from "@/stores/businessStore";
import { useTranslation } from "react-i18next";
import { lightHaptic } from "@/lib/haptics";

export default function InvoiceDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const invoice = useInvoiceStore((s) => s.getInvoiceById(id ?? ""));
  const profile = useBusinessStore((s) => s.profile);
  const viewShotRef = useRef<any>(null);
  const [saving, setSaving] = useState(false);

  if (!invoice) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F2F2F7]">
        <BlurHeader
          title={t("receipt")}
          leftAction={
            <Pressable onPress={() => router.back()} className="p-1">
              <ChevronLeft size={24} color="#007AFF" strokeWidth={2.5} />
            </Pressable>
          }
        />
        <Text className="text-gray-400">Invoice not found</Text>
      </View>
    );
  }

  const handleCaptureAndShare = async () => {
    if (!viewShotRef.current?.capture) return;
    try {
      lightHaptic();
      const uri = await viewShotRef.current.capture();
      await Sharing.shareAsync(`file://${uri}`, {
        mimeType: "image/png",
        dialogTitle: t("share"),
      });
    } catch {
      // user cancelled
    }
  };

  const handleSaveToGallery = async () => {
    if (!viewShotRef.current?.capture || saving) return;
    setSaving(true);
    try {
      lightHaptic();

      const { status } = await requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          t("permissionRequired") || "Permission Required",
          t("galleryPermissionMessage") ||
            "Storage permission is needed to save to gallery.",
        );
        setSaving(false);
        return;
      }

      const tmpUri = await viewShotRef.current.capture();
      const fileUri = tmpUri.startsWith("file://") ? tmpUri : `file://${tmpUri}`;
      await Asset.create(fileUri);

      Alert.alert(t("saved"), t("savedToGallery") || "Saved to Gallery");
    } catch (e) {
      console.log("Save to gallery error:", e);
      Alert.alert(
        t("error") || "Error",
        t("saveFailed") || "Failed to save image.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-[#F2F2F7]">
      <BlurHeader
        title={t("receipt")}
        leftAction={
          <Pressable onPress={() => router.back()} className="p-1">
            <ChevronLeft size={24} color="#007AFF" strokeWidth={2.5} />
          </Pressable>
        }
      />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <ViewShot
          ref={viewShotRef}
          options={{ format: "png", quality: 1, result: "tmpfile" }}
          style={{
            marginHorizontal: 16,
            marginTop: 16,
            borderRadius: 16,
            overflow: "hidden",
          }}
        >
          <ReceiptLayout invoice={invoice} profile={profile} />
        </ViewShot>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 flex-row gap-3 border-t border-gray-200 bg-[#F2F2F7]/95 px-4 py-3">
        <View className="flex-1">
          <SquircleButton
            variant="secondary"
            onPress={handleCaptureAndShare}
            icon={<Share2 size={18} color="#007AFF" strokeWidth={2.5} />}
          >
            {t("share")}
          </SquircleButton>
        </View>
        <View className="flex-1">
          <SquircleButton
            variant="primary"
            onPress={handleSaveToGallery}
            disabled={saving}
            icon={<Download size={18} color="white" strokeWidth={2.5} />}
          >
            {saving ? "Saving..." : t("saveToGallery")}
          </SquircleButton>
        </View>
      </View>
    </View>
  );
}
