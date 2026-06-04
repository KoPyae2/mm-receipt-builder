import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { ChevronLeft, Camera, Trash2 } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { BlurHeader } from "@/components/BlurHeader";
import { AppCard } from "@/components/AppCard";
import { SquircleButton } from "@/components/SquircleButton";
import { useBusinessStore } from "@/stores/businessStore";
import { useTranslation } from "react-i18next";
import { lightHaptic } from "@/lib/haptics";

export default function BusinessProfile() {
  const router = useRouter();
  const { t } = useTranslation();
  const profile = useBusinessStore((s) => s.profile);
  const updateProfile = useBusinessStore((s) => s.updateProfile);
  const setLogoUri = useBusinessStore((s) => s.setLogoUri);

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address ?? "");
  const [socialMedia, setSocialMedia] = useState(profile.socialMedia ?? "");
  const [logoUri, setLogoUriState] = useState(profile.logoUri ?? "");

  const handlePickLogo = () => {
    Alert.alert(t("logo"), "", [
      {
        text: t("chooseFromGallery"),
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
          if (!result.canceled && result.assets[0]) {
            setLogoUriState(result.assets[0].uri);
          }
        },
      },
      {
        text: t("takePhoto"),
        onPress: async () => {
          const perms = await ImagePicker.requestCameraPermissionsAsync();
          if (perms.status !== "granted") {
            Alert.alert(t("permissionRequired"));
            return;
          }
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
          if (!result.canceled && result.assets[0]) {
            setLogoUriState(result.assets[0].uri);
          }
        },
      },
      { text: t("cancel"), style: "cancel" },
    ]);
  };

  const handleRemoveLogo = () => {
    setLogoUriState("");
  };

  const handleSave = () => {
    lightHaptic();
    updateProfile({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim() || undefined,
      socialMedia: socialMedia.trim() || undefined,
    });
    setLogoUri(logoUri || "");
    router.back();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-[#F2F2F7]"
    >
      <BlurHeader
        title={t("businessProfile")}
        leftAction={
          <Pressable onPress={() => router.back()} className="p-1">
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
        {/* Logo Section */}
        <View className="items-center pt-6">
          <Pressable
            onPress={handlePickLogo}
            className="relative mb-1 overflow-hidden rounded-2xl border-2 border-dashed border-gray-300 bg-white"
            style={{ width: 100, height: 100 }}
          >
            {logoUri ? (
              <Image
                source={{ uri: logoUri }}
                className="h-full w-full"
                resizeMode="cover"
              />
            ) : (
              <View className="h-full w-full items-center justify-center">
                <Camera size={28} color="#C7C7CC" strokeWidth={1.5} />
              </View>
            )}
          </Pressable>
          <Text className="mb-1 text-sm text-gray-400">
            {t("tapToChangeLogo")}
          </Text>
          {logoUri ? (
            <Pressable
              onPress={handleRemoveLogo}
              className="flex-row items-center rounded-full bg-red-50 px-3 py-1"
            >
              <Trash2 size={12} color="#FF3B30" strokeWidth={2.5} />
              <Text className="ml-1 text-xs text-red-500">
                {t("removeLogo")}
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Form */}
        <View className="px-4 pt-4">
          <AppCard>
            <Text className="mb-3 text-sm font-semibold text-gray-400">
              {t("businessProfile").toUpperCase()}
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t("enterBusinessName")}
              placeholderTextColor="#C7C7CC"
              className="mb-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-black"
            />
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder={t("enterPhone")}
              placeholderTextColor="#C7C7CC"
              keyboardType="phone-pad"
              className="mb-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-black"
            />
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder={t("enterAddress")}
              placeholderTextColor="#C7C7CC"
              className="mb-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-black"
            />
            <TextInput
              value={socialMedia}
              onChangeText={setSocialMedia}
              placeholder={t("facebookPage")}
              placeholderTextColor="#C7C7CC"
              autoCapitalize="none"
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-base text-black"
            />
          </AppCard>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 border-t border-gray-200 bg-[#F2F2F7]/95 px-4 py-3">
        <SquircleButton onPress={handleSave} variant="primary">
          {t("saveProfile")}
        </SquircleButton>
      </View>
    </KeyboardAvoidingView>
  );
}
