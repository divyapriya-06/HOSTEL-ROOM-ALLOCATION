import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';

type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  StudentHome: undefined;
  WardenHome: undefined;
  AdminHome: undefined;
};

type Nav = NativeStackNavigationProp<RootStackParamList, 'Splash'>;

const SplashScreen = () => {
  const navigation = useNavigation<Nav>();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Gradient Circle Logo */}
        <LinearGradient
          colors={['#8E2DE2', '#FF5F9E']}
          style={styles.logoGradient}
        >
          <View style={styles.logoWhiteCircle}>
            <Image
              source={require('../../../assets/logo.png')}
              style={styles.logo}
              resizeMode="cover"
            />
          </View>
        </LinearGradient>

        {/* Welcome Text */}
        <Text style={styles.welcomeText}>Welcome</Text>

        {/* Loader */}
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#8E2DE2" />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoGradient: {
    padding: 5,
    borderRadius: 66,
    marginBottom: 35,
  },
  logoWhiteCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'white',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 55,
  },
  welcomeText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#8E2DE2',
  },
  loaderContainer: {
    marginTop: 45,
  },
});

export default SplashScreen;
