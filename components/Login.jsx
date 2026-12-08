import { View, Text, Image, StyleSheet, TouchableOpacity, ImageBackground } from 'react-native';
import React from 'react';
import { Colors } from '@/constants/Colors';
import { useRouter } from 'expo-router';

export default function login() {

  const router = useRouter();

  return (
    <ImageBackground
      source={require('../assets/images/Onboarding.png')}
      style={styles.screenContainer} 
      resizeMode="cover" 
    >
      <Image 
        source={require('../assets/images/a.png')} 
        style={styles.image}
      />
      <View style={styles.container}>
        <Text style={{
          fontSize: 24,
          fontFamily: 'OpenSauceTwo-Medium',
          textAlign: 'center',
          marginTop: 64,
        }}>
          Welcome to the UnCat!
        </Text>

        <Text style={{
          fontSize: 14,
          fontFamily: 'OpenSauceTwo-Regular',
          textAlign: 'center',
          marginTop: 24,
          color: '#8D91A1',
        }}>
          Welcome to UnCat! Here, you can vote on different topics and share your opinions. Your participation matters and helps create a community where everyone's voice is heard. 
        </Text>

        <TouchableOpacity style={styles.button} onPress={() => router.push('/auth/sign-in')}>
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    alignItems: 'center', 
    paddingTop: 80,
  },
  container: {
    backgroundColor: Colors.White,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 24, 
  },
  image: {
    width: 380,
    height: 380,
    
  },
  button: {
    width: '100%', 
    paddingVertical: 16,
    borderRadius: 8,
    marginTop: 36,
    backgroundColor: '#2f2f2f',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontFamily: 'OpenSauceTwo-Medium',
    textAlign: 'center',
    color: '#ffffff',
  },
});


