import { View, Text, TouchableOpacity } from "react-native";
import { lightHaptic } from "@/lib/haptics";

type ButtonVariant = "primary" | "secondary" | "destructive";

interface SquircleButtonProps {
  children?: React.ReactNode;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

const variantStyles: Record<ButtonVariant, { bg: string; text: string }> = {
  primary: {
    bg: "bg-[#007AFF]",
    text: "text-white",
  },
  secondary: {
    bg: "bg-gray-100",
    text: "text-[#007AFF]",
  },
  destructive: {
    bg: "bg-red-500",
    text: "text-white",
  },
};

export function SquircleButton({
  children,
  onPress,
  variant = "primary",
  icon,
  className = "",
  disabled = false,
}: SquircleButtonProps) {
  const styles = variantStyles[variant];

  return (
    <TouchableOpacity
      onPress={() => {
        if (!disabled) {
          lightHaptic();
          onPress();
        }
      }}
      disabled={disabled}
      className={`flex-row items-center justify-center rounded-full px-6 py-3.5 active:opacity-80 ${styles.bg} ${disabled ? "opacity-50" : ""} ${className}`}
      style={{ minHeight: 50, elevation: variant === "primary" ? 2 : 0 }}
    >
      {icon != null && <View className="mr-2">{icon}</View>}
      {typeof children === "string" ? (
        <Text className={`text-base font-semibold ${styles.text}`}>
          {children}
        </Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

export default SquircleButton;
