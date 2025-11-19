import * as React from "react";
import { View, Modal, TouchableOpacity, StyleSheet, ViewStyle, Dimensions, TouchableWithoutFeedback } from "react-native";
import { cn } from "./utils";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface PopoverProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

const PopoverContext = React.createContext<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}>({});

function Popover({ open, onOpenChange, children }: PopoverProps) {
  return (
    <PopoverContext.Provider value={{ open, onOpenChange }}>
      <View>
        {React.Children.map(children, (child) => {
          if (React.isValidElement(child)) {
            return React.cloneElement(child as React.ReactElement<any>, {
              open,
              onOpenChange,
            });
          }
          return child;
        })}
      </View>
    </PopoverContext.Provider>
  );
}

interface PopoverTriggerProps {
  asChild?: boolean;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const PopoverTrigger = React.forwardRef<
  View,
  PopoverTriggerProps
>(({ asChild, children, open, onOpenChange }, ref) => {
  const context = React.useContext(PopoverContext);
  const isOpen = open ?? context.open;
  const handleOpenChange = onOpenChange ?? context.onOpenChange;

  const handlePress = () => {
    handleOpenChange?.(!isOpen);
  };

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {
      onPress: handlePress,
      ref,
    });
  }

  return (
    <TouchableOpacity onPress={handlePress} ref={ref as any} activeOpacity={0.7}>
      {children}
    </TouchableOpacity>
  );
});

PopoverTrigger.displayName = "PopoverTrigger";

interface PopoverContentProps {
  className?: string;
  align?: "start" | "center" | "end";
  sideOffset?: number;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  style?: ViewStyle;
}

function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  children,
  open,
  onOpenChange,
  style,
}: PopoverContentProps) {
  const context = React.useContext(PopoverContext);
  const isOpen = open ?? context.open;
  const handleOpenChange = onOpenChange ?? context.onOpenChange;

  if (!isOpen) return null;

  return (
    <Modal
      visible={open}
      transparent={true}
      animationType="fade"
      onRequestClose={() => handleOpenChange?.(false)}
    >
      <TouchableWithoutFeedback onPress={() => handleOpenChange?.(false)}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.content,
                align === "start" && styles.contentAlignStart,
                align === "end" && styles.contentAlignEnd,
                { marginTop: sideOffset },
                style,
                className && cn(className),
              ]}
            >
              {children}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

interface PopoverAnchorProps {
  children: React.ReactNode;
}

function PopoverAnchor({ children }: PopoverAnchorProps) {
  return <View>{children}</View>;
}

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ececf0",
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    minWidth: 200,
    maxWidth: SCREEN_WIDTH - 32,
  },
  contentAlignStart: {
    alignSelf: "flex-start",
    marginLeft: 16,
  },
  contentAlignEnd: {
    alignSelf: "flex-end",
    marginRight: 16,
  },
});
