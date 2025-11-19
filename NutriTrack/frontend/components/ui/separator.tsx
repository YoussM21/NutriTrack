import * as React from 'react';
import { View, ViewStyle } from 'react-native';
import { cn } from './utils';

interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
  className?: string;
  style?: ViewStyle;
}

export function Separator({ 
  orientation = 'horizontal', 
  decorative = true,
  style 
}: SeparatorProps) {
  return (
    <View
      style={cn(
        {
          backgroundColor: 'rgba(0, 0, 0, 0.1)', // border color (bg-border)
          flexShrink: 0,
          ...(orientation === 'horizontal'
            ? { width: '100%', height: 1 }
            : { height: '100%', width: 1 }),
        },
        style
      )}
    />
  );
}

