import { View, Text, TouchableOpacity } from "react-native";
import { selectionHaptic } from "@/lib/haptics";

interface SegmentedControlProps {
  options: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
}

export function SegmentedControl({
  options,
  selectedIndex,
  onChange,
}: SegmentedControlProps) {
  return (
    <View className="flex-row rounded-full bg-gray-200 p-1">
      {options.map((option, index) => {
        const isSelected = index === selectedIndex;
        return (
          <TouchableOpacity
            key={option}
            activeOpacity={0.7}
            onPress={() => {
              selectionHaptic();
              onChange(index);
            }}
            className={`flex-1 items-center justify-center rounded-full px-4 py-2 ${
              isSelected
                ? "bg-white shadow-sm"
                : "bg-transparent"
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                isSelected ? "text-[#007AFF]" : "text-gray-500"
              }`}
            >
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default SegmentedControl;
