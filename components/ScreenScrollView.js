import React from 'react';
import { Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// iOSの下端はScrollViewの自動inset調整に任せ、背後にもコンテンツを描画する。
const defaultSafeAreaEdges = Platform.OS === 'ios' ? ['left', 'right'] : ['left', 'right', 'bottom'];

export default function ScreenScrollView({ style, safeAreaEdges = defaultSafeAreaEdges, ...props }) {
  return (
    <SafeAreaView edges={safeAreaEdges} style={[styles.container, style]}>
      <ScrollView {...props} style={style} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
