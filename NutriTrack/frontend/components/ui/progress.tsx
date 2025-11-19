import * as React from "react";
import { View, ViewStyle } from "react-native";
import { cn } from "./utils";

interface ProgressProps {
  value?: number;
  className?: string;
  style?: ViewStyle;
}

export function Progress({ value = 0, className, style, ...props }: ProgressProps) {
  const clampedValue = Math.min(Math.max(value, 0), 100);

  return (
    <View
      style={cn(
        {
          backgroundColor: "rgba(3, 2, 19, 0.2)",
          height: 8,
          width: "100%",
          borderRadius: 999,
          overflow: "hidden",
          position: "relative",
        },
        style
      )}
      {...props}
    >
      <View
        style={{
          backgroundColor: "#030213",
          height: "100%",
          width: `${clampedValue}%`,
          borderRadius: 999,
          position: "absolute",
          left: 0,
          top: 0,
        }}
      />
    </View>
  );
}

export type { ProgressProps };
