import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { View, Image, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { useTheme, Button, IconButton, Text } from 'react-native-paper';
import { CameraView, PermissionStatus, useCameraPermissions } from 'expo-camera';
import ScreenArrangement, { useScreenArrangement } from '../components/ScreenArrangement';
import styles from '../components/DiagnoseStyle';
import { exercises } from '../constants/exercises';

const isScreenshotMode = __DEV__ && process.env.EXPO_PUBLIC_SCREENSHOT_MODE === '1';

const ExerciseScreen = ({ route, navigation }) => {
  const isSplit = useScreenArrangement();
  const isFocused = useIsFocused();
  const theme = useTheme();
  const mode = route.name.startsWith('Diagnose') ? 'Diagnose' : 'Training';
  const exerciseIndex = exercises.findIndex(item => `${mode}${item.number}` === route.name);
  const exercise = exercises[exerciseIndex];
  const nextExercise = exercises[exerciseIndex + 1];
  const isDiagnose = mode === 'Diagnose';
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const showPreview = isFocused && (isSplit || isCameraOpen);
  const [permission, requestPermission] = useCameraPermissions({ get: isFocused && !isScreenshotMode });

  useEffect(() => {
    if (isFocused && isSplit && !isScreenshotMode && permission?.status === PermissionStatus.UNDETERMINED) {
      requestPermission();
    }
  }, [isFocused, isSplit, permission?.status, requestPermission]);

  const pauseCamera = () => {
    setIsPaused(prevState => !prevState);
  };

  const toggleCamera = () => {
    if (!isCameraOpen && !isScreenshotMode) {
      requestPermission();
    }
    setIsCameraOpen(!isCameraOpen);
  };

  const goNext = (score) => {
    setIsCameraOpen(false);
    const nextRoute = nextExercise
      ? `${mode}${nextExercise.number}`
      : isDiagnose ? 'DiagnoseResult' : 'TrainingComplete';

    if (isDiagnose) {
      const previousScores = exerciseIndex === 0 ? {} : route.params;
      navigation.navigate(nextRoute, { ...previousScores, [exercise.key]: score });
    } else {
      navigation.navigate(nextRoute);
    }
  };

  const example = <Image source={exercise.image} style={styles.exampleImage} />;
  const preview = permission?.status === PermissionStatus.DENIED ? (
    <View style={styles.cameraError}>
      <Text style={isSplit ? undefined : styles.cameraErrorText}>カメラへのアクセスを許可してください</Text>
    </View>
  ) : isScreenshotMode || permission?.granted ? (
    <Pressable onPress={pauseCamera} style={styles.container}>
      {__DEV__ && isScreenshotMode ? (
        <Image
          source={require('../assets/images/screenshot-camera-preview.jpg')}
          resizeMode="cover"
          style={styles.camera}
        />
      ) : (
        <CameraView facing="front" active={!isPaused} style={styles.camera} />
      )}
      <Text style={styles.cameraPauseText}>{isPaused ? '映像をタップして再開' : '映像をタップして一時停止'}</Text>
    </Pressable>
  ) : null;
  const instructions = (
    <View style={isSplit && styles.splitFooter}>
      <View style={styles.progress}>
        <Text variant="displayLarge" style={{color: theme.colors.dynamic.primary}}>{exercise.number}</Text>
        <Text variant="labelMedium" style={{color: theme.colors.dynamic.secondary}}> / {exercises.length}</Text>
      </View>
      {exercise.instructions.map(instruction => (
        <Text key={instruction} variant="bodyMedium">{instruction}</Text>
      ))}
    </View>
  );
  const buttons = (
    <View style={isSplit && styles.splitFooter}>
      {isDiagnose ? exercise.scoreOptions.map(({ score, label }) => (
        <Button key={score} mode="contained" style={styles.inputButton} onPress={() => goNext(score)}>{label}</Button>
      )) : (
        <Button mode="contained-tonal" style={styles.inputButton} onPress={() => goNext()}>次へ</Button>
      )}
    </View>
  );

  if (isSplit) {
    return (
      <>
        <ScreenArrangement
          backgroundColor={theme.colors.dynamic.background}
          primary={
            <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={styles.splitContent}>
              <View style={styles.splitMedia}>{example}</View>
              {instructions}
            </ScrollView>
          }
          secondary={
            <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={styles.splitContent}>
              <View style={[styles.splitMedia, {backgroundColor: theme.colors.dynamic.surface}]}>
                {showPreview && preview}
              </View>
              {buttons}
            </ScrollView>
          }
        />
        <StatusBar style="auto" />
      </>
    );
  }

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={[styles.container, {backgroundColor: theme.colors.dynamic.background}]}>
      <View style={styles.cameraContainer}>
        {showPreview ? preview : example}
        <IconButton
          icon={isCameraOpen ? 'close' : 'camera'}
          accessibilityLabel={isCameraOpen ? 'カメラを閉じる' : 'カメラを開く'}
          mode={isCameraOpen ? 'contained-tonal' : 'contained'}
          style={styles.cameraButton}
          onPress={toggleCamera}
        />
      </View>
      <View style={styles.inputContainer}>
        {instructions}
        {buttons}
      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
};

export default ExerciseScreen;
