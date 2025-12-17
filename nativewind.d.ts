/// <reference types="nativewind/types" />

declare module 'react-native-reanimated' {
  export const LinearGradient: any;
}

declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}