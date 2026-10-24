import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { View, Image, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, Button, IconButton, Text } from 'react-native-paper';
import { CameraView, useCameraPermissions } from 'expo-camera';
import styles from '../components/DiagnoseStyle';
import { exercises } from '../constants/exercises';

const ExerciseScreen = ({ route, navigation }) => {
  const theme = useTheme();
  const mode = route.name.startsWith('Diagnose') ? 'Diagnose' : 'Training';
  const exerciseIndex = exercises.findIndex(item => `${mode}${item.number}` === route.name);
  const exercise = exercises[exerciseIndex];
  const nextExercise = exercises[exerciseIndex + 1];
  const isDiagnose = mode === 'Diagnose';
  const [hasPermission, setHasPermission] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [, requestPermission] = useCameraPermissions();

  const getPermission = async () => {
    const result = await requestPermission();
    setHasPermission(result?.granted === true);
  };

  const pauseCamera = () => {
    setIsPaused(prevState => !prevState);
  };

  const openCamera = () => {
    if (isCameraOpen) {
      setIsCameraOpen(false);
    } else {
      getPermission();
      setIsCameraOpen(true);
    }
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
          <Image source={exercise.image} style={styles.exampleImage} />
        )}
        <IconButton icon={isCameraOpen ? 'close' : 'camera'} mode={isCameraOpen ? 'contained-tonal' : 'contained'} style={styles.cameraButton} onPress={openCamera} />
      </View>
      <View style={styles.inputContainer}>
        <View>
          <View style={styles.progress}>
            <Text variant="displayLarge" style={{color: theme.colors.dynamic.primary}}>{exercise.number}</Text>
            <Text variant="labelMedium" style={{color: theme.colors.dynamic.secondary}}> / {exercises.length}</Text>
          </View>
          {exercise.instructions.map(instruction => (
            <Text key={instruction} variant="bodyMedium">{instruction}</Text>
          ))}
        </View>
        <View>
          {isDiagnose ? exercise.scoreOptions.map(({ score, label }) => (
            <Button key={score} mode="contained" style={styles.inputButton} onPress={() => goNext(score)}>{label}</Button>
          )) : (
            <Button mode="contained-tonal" style={styles.inputButton} onPress={() => goNext()}>次へ</Button>
          )}
        </View>
      </View>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
};

export default ExerciseScreen;
