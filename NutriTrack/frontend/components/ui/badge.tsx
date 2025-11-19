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

  return (
    <View style={cn(badgeStyle, style)} {...props}>
      {typeof children === "string" ? (
        <Text style={textStyle}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
}
