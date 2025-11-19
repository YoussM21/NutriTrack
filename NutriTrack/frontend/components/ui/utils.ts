import { ViewStyle, TextStyle, ImageStyle, StyleSheet } from 'react-native';

type Style = ViewStyle | TextStyle | ImageStyle;

export function cn(...styles: (Style | Style[] | undefined | null | false)[]): Style {
  const flattenedStyles: Style[] = [];
  
  styles.forEach(style => {
    if (!style) return;
    if (Array.isArray(style)) {
      flattenedStyles.push(cn(...style));
    } else {
      flattenedStyles.push(style);
    }
  });
  
  return StyleSheet.flatten(flattenedStyles) as Style;
}