import { useCallback, forwardRef } from "react";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import type { BottomSheetModalProps } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface AppBottomSheetProps
  extends Omit<BottomSheetModalProps, "snapPoints" | "children"> {
  snapPoints?: (string | number)[];
  children: React.ReactNode;
  showHandle?: boolean;
}

const AppBottomSheet = forwardRef<BottomSheetModal, AppBottomSheetProps>(
  (
    {
      snapPoints = ["50%", "90%"],
      children,
      showHandle = true,
      enableDynamicSizing = true,
      ...props
    },
    ref,
  ) => {
    const insets = useSafeAreaInsets();

    const renderBackdrop = useCallback(
      (backdropProps: any) => (
        <BottomSheetBackdrop
          {...backdropProps}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.5}
        />
      ),
      [],
    );

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        enableDynamicSizing={enableDynamicSizing}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={{
          backgroundColor: "#D1D1D6",
          width: 36,
          height: 5,
          borderRadius: 2.5,
        }}
        handleStyle={{
          display: showHandle ? "flex" : "none",
          paddingTop: 8,
          paddingBottom: 4,
        }}
        backgroundStyle={{
          backgroundColor: "#F2F2F7",
          borderRadius: 24,
        }}
        style={{
          marginHorizontal: 0,
        }}
        {...props}
      >
        <BottomSheetView style={{ paddingBottom: insets.bottom + 16 }}>
          {children}
        </BottomSheetView>
      </BottomSheetModal>
    );
  },
);

AppBottomSheet.displayName = "AppBottomSheet";

export { AppBottomSheet };
export default AppBottomSheet;
