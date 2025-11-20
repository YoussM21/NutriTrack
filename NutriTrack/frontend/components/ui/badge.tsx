import * as React from "react";
import { View, Text, ViewStyle, TextStyle } from "react-native";
import { cn } from "./utils";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  style?: ViewStyle;
}

const getBadgeStyles = (variant: BadgeVariant): ViewStyle => {
  const baseStyle: ViewStyle = {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: "flex-start",
  };

  const variantStyles: Record<BadgeVariant, ViewStyle> = {
    default: {
      backgroundColor: "#030213",
      borderWidth: 1,
      borderColor: "transparent",
    },
    secondary: {
      backgroundColor: "#ececf0",
      borderWidth: 1,
      borderColor: "transparent",
    },
    destructive: {
      backgroundColor: "#d4183d",
      borderWidth: 1,
      borderColor: "transparent",
    },
    outline: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: "rgba(0, 0, 0, 0.1)",
    },
  };

  return { ...baseStyle, ...variantStyles[variant] };
};

const getBadgeTextStyles = (variant: BadgeVariant): TextStyle => {
  const baseStyle: TextStyle = {
    fontSize: 12,
    fontWeight: "500",
  };

  const variantTextStyles: Record<BadgeVariant, TextStyle> = {
    default: { color: "#ffffff" },
    secondary: { color: "#030213" },
    destructive: { color: "#ffffff" },
    outline: { color: "#030213" },
  };

  return { ...baseStyle, ...variantTextStyles[variant] };
};

export function Badge({ children, variant = "default", className, style, ...props }: BadgeProps) {
  const badgeStyle = getBadgeStyles(variant);
  const textStyle = getBadgeTextStyles(variant);

  // Check if children is already a Text component
  const isTextComponent = React.isValidElement(children) && children.type === Text;

  // Helper to safely convert children to string for display
  const getDisplayContent = (): React.ReactNode => {
    if (children == null) {
      return null;
    }

    if (isTextComponent) {
      // If children is already a Text component, clone it and merge styles
      return React.cloneElement(children as React.ReactElement<any>, {
        style: [textStyle, (children as React.ReactElement<any>).props.style],
      });
    }

    // Convert undefined/null values to empty string to avoid React Native errors
    const safeChildren = React.Children.map(children, (child) => {
      if (child == null) {
        return '';
      }
      if (typeof child === 'boolean') {
        return '';
      }
      return child;
    });

    return <Text style={textStyle}>{safeChildren}</Text>;
  };

  return (
    <View style={cn(badgeStyle, style)} {...props}>
      {getDisplayContent()}
    </View>
  );
}
