import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ScreenScrollView({ style, safeAreaEdges = ['left', 'right', 'bottom'], ...props }) {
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
