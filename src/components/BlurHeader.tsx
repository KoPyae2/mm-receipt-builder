import { View, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface BlurHeaderProps {
  title?: string;
  leftAction?: React.ReactNode;
  rightAction?: React.ReactNode;
  children?: React.ReactNode;
  opaqueFallback?: boolean;
}

export function BlurHeader({
  title,
  leftAction,
  rightAction,
  children,
  opaqueFallback = false,
}: BlurHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className={`${
        opaqueFallback
          ? "bg-[#F2F2F7]"
          : "bg-[#F2F2F7]/90 backdrop-blur-xl"
      } border-b border-gray-200`}
      style={{
        paddingTop: insets.top + 8,
        paddingBottom: 12,
      }}
    >
      <View className="flex-row items-center justify-between px-4">
        <View className="w-12 items-start">{leftAction}</View>
        <View className="flex-1 items-center justify-center">
          {title != null ? (
            <Text className="text-lg font-bold text-black">{title}</Text>
          ) : (
            children
          )}
        </View>
        <View className="w-12 items-end">{rightAction}</View>
      </View>
    </View>
  );
}

export default BlurHeader;
