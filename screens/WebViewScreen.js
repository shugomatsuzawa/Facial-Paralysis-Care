import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

const WebViewScreen = ({ route }) => {
  const uri = route.params.uri;

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.container}>
      <WebView
        style={styles.container}
        source={{ uri }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default WebViewScreen;