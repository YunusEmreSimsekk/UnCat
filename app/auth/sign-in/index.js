import { View, Text, TextInput, StyleSheet, TouchableOpacity, ImageBackground, Image } from 'react-native';
import React, { useEffect } from 'react';
import { useNavigation } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../../configs/FireBaseConfig';

export default function SignIn() {
  const router = useRouter();
  const navigation = useNavigation();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, []);

  const OnSignIn = () => {
    if (email === '' || password === '') {
      alert('Please fill in all fields');
      return;
    }

    signInWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        console.log(user);
        router.replace('/main/MainScreen'); 
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        console.log(errorMessage, errorCode);
        if (errorCode === 'auth/invalid-credentials') {
          alert('Invalid Credentials');
        }
      });
  };

  return (
    <ImageBackground
      source={require('../../../assets/images/Onboarding.png')} 
      style={styles.backgroundImage}
      resizeMode="cover" 
    >
      <View style={styles.screenContainer}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>

        <Image 
          source={require('../../../assets/images/Frame.png')} 
          style={styles.image}
        />

        <Text style={styles.headerText}>Sign In</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            onChangeText={(value) => setEmail(value)}
            placeholder="Enter Mail"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            secureTextEntry={true}
            style={styles.input}
            onChangeText={(value) => setPassword(value)}
            placeholder="Enter Password"
          />
        </View>

        <TouchableOpacity onPress={OnSignIn} style={styles.button}>
          <Text style={styles.buttonText}>Sign In</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace('auth/sign-up')}>
          <Text style={styles.createAccountText}>Create account</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace('main/MainScreen')}>
          <Text style={styles.createAccountText}>Contiue as a Guest</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
  },
  screenContainer: {
    flex: 1,
    padding: 24,
    paddingTop: 80,
    alignItems: 'center', 
  },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 24,
  },
  image: {
    width: 48,
    height: 48,
    marginBottom: 8,
  },
  headerText: {
    fontSize: 24,
    fontFamily: 'OpenSauceTwo-Bold',
    textAlign: 'center', 
    marginBottom: 32, 
  },
  inputContainer: {
    marginTop: 16,
    width: '100%',
  },
  label: {
    fontFamily: 'OpenSauceTwo',
  },
  input: {
    backgroundColor: '#F6F7F9', 
    borderRadius: 8, 
    padding: 12,
    marginTop: 8,
    fontFamily: 'OpenSauceTwo',
  },
  button: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    marginTop: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2f2f2f',
  },
  buttonText: {
    fontSize: 16,
    fontFamily: 'OpenSauceTwo',
    textAlign: 'center',
    color: '#ffffff',
  },
  createAccountText: {
    fontSize: 16,
    fontFamily: 'OpenSauceTwo',
    textAlign: 'center',
    color: Colors.Black,
    marginTop: 24,
  },
});

