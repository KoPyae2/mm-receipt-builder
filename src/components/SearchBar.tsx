import { View, TextInput } from "react-native";
import { Search } from "lucide-react-native";
import { useTranslation } from "react-i18next";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export function SearchBar({ value, onChangeText }: SearchBarProps) {
  const { t } = useTranslation();
  return (
    <View className="mx-4 mb-3 flex-row items-center rounded-2xl bg-white px-4 py-3 shadow-sm">
      <Search size={18} color="#8E8E93" strokeWidth={2.5} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t("searchPlaceholder")}
        placeholderTextColor="#C7C7CC"
        className="ml-2 flex-1 text-base text-black"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />
    </View>
  );
}

export default SearchBar;
