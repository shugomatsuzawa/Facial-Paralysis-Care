import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { View, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, Button, IconButton, Text } from 'react-native-paper';
import { CameraView, useCameraPermissions } from 'expo-camera';
import styles from '../../components/DiagnoseStyle';

const Diagnose05Screen = ({ route, navigation }) => {
  const theme = useTheme();
  // console.log(route);
  const [hasPermission, setHasPermission] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  const getPermission = async () => {
    const result = await requestPermission();
    setHasPermission(result?.granted === true);
  };

  const pauseCamera = () => {
    setIsPaused(prevState => !prevState);
    console.log('isPaused is', !isPaused);
  };

  const openCamera = () => {
    if (isCameraOpen) {
      setIsCameraOpen(false);
      console.log('isCameraOpen is', isCameraOpen);
    } else {
      getPermission();
      setIsCameraOpen(true);
      console.log('isCameraOpen is', isCameraOpen);
    }
  };

  const addParams = (score) => {
    const params = { ...route.params };
    setIsCameraOpen(false);
    params.katame = score;
    navigation.navigate('Diagnose06', params)
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.container, {backgroundColor: theme.colors.dynamic.background}]}>
      <View style={styles.cameraContainer}>
        {isCameraOpen && !hasPermission ? (
          <View style={styles.cameraError}>
            <Text style={styles.cameraErrorText}>カメラへのアクセスを許可してください</Text>
          </View>
        ) : isCameraOpen ? (
          <Pressable onPress={pauseCamera}>
            <CameraView facing="front" active={!isPaused} style={styles.camera} />
            <Text style={styles.cameraPauseText}>{isPaused ? '映像をタップして再開' : '映像をタップして一時停止'}</Text>
          </Pressable>
        ) : (
          <Image source={require('../../assets/images/05_katame.png')} style={styles.exampleImage} />
        )}
        <IconButton icon={isCameraOpen ? 'close' : 'camera'} mode={isCameraOpen ? 'contained-tonal' : 'contained'} style={styles.cameraButton} onPress={openCamera} />
      </View>
      <View style={styles.inputContainer}>
        <View>
          <View style={styles.progress}>
            <Text variant="displayLarge" style={{color: theme.colors.dynamic.primary}}>05</Text>
            <Text variant="labelMedium" style={{color: theme.colors.dynamic.secondary}}> / 10</Text>
          </View>
          <Text variant="bodyMedium">動かしづらい方の目でウインクしてみてください。</Text>
          <Text variant="bodyMedium">難しいと思いますのでできなくても大丈夫です。</Text>
        </View>
        <View>
          <Button mode="contained" style={styles.inputButton} onPress={() => addParams(4)}>動く</Button>
          <Button mode="contained" style={styles.inputButton} onPress={() => addParams(2)}>少し動く</Button>
          <Button mode="contained" style={styles.inputButton} onPress={() => addParams(0)}>動かない</Button>
        </View>
      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
};

export default Diagnose05Screen;
