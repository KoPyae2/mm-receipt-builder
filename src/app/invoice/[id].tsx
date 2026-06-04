import { View, Text } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function InvoiceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View className="flex-1 items-center justify-center bg-[#F2F2F7]">
      <Text className="text-gray-400">Invoice #{id} — Coming Soon</Text>
    </View>
  );
}
