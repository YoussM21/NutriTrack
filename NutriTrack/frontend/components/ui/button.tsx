import * as React from "react";
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator } from "react-native";
import { cn } from "./utils";

type ButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
type ButtonSize = "default" | "sm" | "lg" | "icon";

interface ButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  style?: ViewStyle;
  loading?: boolean;
}

const getButtonStyles = (variant: ButtonVariant, size: ButtonSize): ViewStyle => {
  const baseStyle: ViewStyle = {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
  };

  const variantStyles: Record<ButtonVariant, ViewStyle> = {
    default: { backgroundColor: "#030213" },
    destructive: { backgroundColor: "#d4183d" },
    outline: {
      backgroundColor: "transparent",
      borderWidth: 1,
      borderColor: "#030213",
    },
    secondary: { backgroundColor: "#ececf0" },
    ghost: { backgroundColor: "transparent" },
    link: { backgroundColor: "transparent" },
  };

  const sizeStyles: Record<ButtonSize, ViewStyle> = {
    default: { height: 36, paddingHorizontal: 16, paddingVertical: 8 },
    sm: { height: 32, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
    lg: { height: 40, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 6 },
    icon: { width: 36, height: 36, padding: 0, borderRadius: 6 },
  };

  return { ...baseStyle, ...variantStyles[variant], ...sizeStyles[size] };
};

const getTextStyles = (variant: ButtonVariant, size: ButtonSize): TextStyle => {
  const baseStyle: TextStyle = {
    fontSize: 14,
    fontWeight: "500",
  };

  const variantTextStyles: Record<ButtonVariant, TextStyle> = {
    default: { color: "#ffffff" },
    destructive: { color: "#ffffff" },
    outline: { color: "#030213" },
    secondary: { color: "#030213" },
    ghost: { color: "#030213" },
    link: { color: "#030213", textDecorationLine: "underline" },
  };

  const sizeTextStyles: Record<ButtonSize, TextStyle> = {
    default: { fontSize: 14 },
    sm: { fontSize: 14 },
    lg: { fontSize: 16 },
    icon: { fontSize: 14 },
  };

  return { ...baseStyle, ...variantTextStyles[variant], ...sizeTextStyles[size] };
};

export function Button({
  children,
  onPress,
  disabled = false,
  variant = "default",
  size = "default",
  style,
  loading = false,
  ...props
}: ButtonProps) {
  const buttonStyle = getButtonStyles(variant, size);
  const textStyle = getTextStyles(variant, size);

  return (
    <TouchableOpacity
      style={cn(buttonStyle, disabled && { opacity: 0.5 }, style)}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textStyle.color as string} />
      ) : (
        typeof children === "string" ? (
          <Text style={textStyle}>{children}</Text>
        ) : (
          children
        )
      )}
    </TouchableOpacity>
  );
}
