import * as React from "react";
import { View, ViewStyle } from "react-native";
import { cn } from "./utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

export function Card({ className, style, ...props }: CardProps) {
  return (
    <View
      style={cn(
        {
          backgroundColor: "#ffffff",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: "rgba(0, 0, 0, 0.1)",
          padding: 24,
        },
        style
      )}
      {...props}
    >
      {props.children}
    </View>
  );
}

export function CardHeader({ className, style, ...props }: { children: React.ReactNode; className?: string; style?: ViewStyle }) {
  return (
    <View
      style={cn(
        {
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: 24,
        },
        style
      )}
      {...props}
    >
      {props.children}
    </View>
  );
}

export function CardTitle({ className, style, ...props }: { children: React.ReactNode; className?: string; style?: ViewStyle }) {
  return (
    <View style={cn({}, style)} {...props}>
      {props.children}
    </View>
  );
}

export function CardDescription({ className, style, ...props }: { children: React.ReactNode; className?: string; style?: ViewStyle }) {
  return (
    <View style={cn({}, style)} {...props}>
      {props.children}
    </View>
  );
}

export function CardAction({ className, style, ...props }: { children: React.ReactNode; className?: string; style?: ViewStyle }) {
  return (
    <View style={cn({}, style)} {...props}>
      {props.children}
    </View>
  );
}

export function CardContent({ className, style, ...props }: { children: React.ReactNode; className?: string; style?: ViewStyle }) {
  return (
    <View
      style={cn(
        {
          paddingHorizontal: 24,
        },
        style
      )}
      {...props}
    >
      {props.children}
    </View>
  );
}

export function CardFooter({ className, style, ...props }: { children: React.ReactNode; className?: string; style?: ViewStyle }) {
  return (
    <View
      style={cn(
        {
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 24,
          paddingBottom: 24,
        },
        style
      )}
      {...props}
    >
      {props.children}
    </View>
  );
}
