import { Alert, Pressable, View } from "react-native";
import { Trash2 } from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useTranslation } from "react-i18next";
import { destructiveHaptic } from "@/lib/haptics";

interface SwipeableRowProps {
  children: React.ReactNode;
  onDelete: () => void;
}

const DELETE_BUTTON_WIDTH = 80;

export function SwipeableRow({ children, onDelete }: SwipeableRowProps) {
  const { t } = useTranslation();
  const translateX = useSharedValue(0);
  const isOpen = useSharedValue(false);

  const closeRow = () => {
    "worklet";
    translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
    isOpen.value = false;
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .onUpdate((event) => {
      if (isOpen.value) {
        translateX.value = -DELETE_BUTTON_WIDTH + Math.min(0, event.translationX);
      } else {
        translateX.value = Math.min(0, Math.max(-DELETE_BUTTON_WIDTH, event.translationX));
      }
    })
    .onEnd((event) => {
      if (event.translationX < -40 || (isOpen.value && event.translationX < -20)) {
        translateX.value = withSpring(-DELETE_BUTTON_WIDTH, {
          damping: 20,
          stiffness: 200,
        });
        isOpen.value = true;
      } else {
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
        isOpen.value = false;
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleDeletePress = () => {
    destructiveHaptic();
    Alert.alert(t("delete"), t("deleteConfirm"), [
      { text: t("cancel"), style: "cancel", onPress: () => closeRow() },
      {
        text: t("delete"),
        style: "destructive",
        onPress: () => {
          closeRow();
          setTimeout(onDelete, 200);
        },
      },
    ]);
  };

  return (
    <View className="mx-4 mb-3 overflow-hidden rounded-2xl">
      <Pressable
        onPress={handleDeletePress}
        className="absolute bottom-0 right-0 top-0 items-center justify-center rounded-2xl bg-red-500"
        style={{ width: DELETE_BUTTON_WIDTH }}
      >
        <Trash2 size={22} color="white" strokeWidth={2.5} />
      </Pressable>
      <GestureDetector gesture={panGesture}>
        <Animated.View style={animatedStyle}>
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

export default SwipeableRow;
