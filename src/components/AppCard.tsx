import { Pressable, View } from "react-native";

interface AppCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  className?: string;
}

export function AppCard({
  children,
  onPress,
  className = "",
}: AppCardProps) {
  const content = (
    <View
      className={`rounded-2xl bg-white p-4 shadow-sm ${className}`}
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      {children}
    </View>
  );

  if (onPress != null) {
    return (
      <Pressable onPress={onPress} className="active:opacity-70">
        {content}
      </Pressable>
    );
  }

  return content;
}

export default AppCard;
