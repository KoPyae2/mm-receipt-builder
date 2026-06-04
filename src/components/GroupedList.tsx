import { View, Text, Pressable } from "react-native";
import { ChevronRight } from "lucide-react-native";

interface GroupedListProps {
  children: React.ReactNode;
}

export function GroupedList({ children }: GroupedListProps) {
  return (
    <View className="mx-4 mt-4 overflow-hidden rounded-2xl bg-white shadow-sm">
      {children}
    </View>
  );
}

interface GroupedListRowProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  showChevron?: boolean;
  onPress?: () => void;
  destructive?: boolean;
  isLast?: boolean;
}

export function GroupedListRow({
  icon,
  label,
  value,
  showChevron = true,
  onPress,
  destructive = false,
  isLast = false,
}: GroupedListRowProps) {
  const content = (
    <View
      className={`flex-row items-center px-4 py-3.5 ${
        isLast ? "" : "border-b border-gray-100"
      }`}
    >
      <View className="mr-3 h-7 w-7 items-center justify-center">
        {icon}
      </View>
      <Text
        className={`flex-1 text-base ${
          destructive ? "text-red-500" : "text-black"
        }`}
      >
        {label}
      </Text>
      <View className="flex-row items-center">
        {value != null && (
          <Text className="mr-2 text-sm text-gray-400">{value}</Text>
        )}
        {showChevron && (
          <ChevronRight size={20} color="#C7C7CC" strokeWidth={2.5} />
        )}
      </View>
    </View>
  );

  if (onPress != null) {
    return (
      <Pressable onPress={onPress} className="active:bg-gray-50">
        {content}
      </Pressable>
    );
  }

  return content;
}

export default GroupedList;
