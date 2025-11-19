import * as React from "react";
import { Text, TextStyle } from "react-native";
import { cn } from "./utils";

interface LabelProps {
  children: React.ReactNode;
  htmlFor?: string;
  className?: string;
  style?: TextStyle;
}

export function Label({ className, style, children, ...props }: LabelProps) {
  return (
    <Text
      style={cn(
        {
          fontSize: 14,
          fontWeight: "500",
          lineHeight: 20,
          color: "#030213",
          marginBottom: 8,
        },
        style
      )}
      {...props}
    >
      {children}
    </Text>
  );
}
