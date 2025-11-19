import * as React from "react";
import { TextInput, TextInputProps, ViewStyle, TextStyle } from "react-native";
import { cn } from "./utils";

interface InputProps extends TextInputProps {
  className?: string;
  style?: TextStyle;
  containerStyle?: ViewStyle;
}

export function Input({ className, style, containerStyle, ...props }: InputProps) {
  return (
    <TextInput
      style={cn(
        {
          height: 36,
          width: "100%",
          minWidth: 0,
          borderRadius: 6,
          borderWidth: 1,
          borderColor: "rgba(0, 0, 0, 0.1)",
          paddingHorizontal: 12,
          paddingVertical: 8,
          fontSize: 14,
          backgroundColor: "#f3f3f5",
          color: "#030213",
        },
        style
      )}
      placeholderTextColor="#717182"
      {...props}
    />
  );
}
