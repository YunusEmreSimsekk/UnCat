import { View, Text, TextInput, StyleSheet, TouchableOpacity, ImageBackground, Image, StatusBar } from 'react-native';
import React, { useEffect } from 'react';
import { useNavigation } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../../configs/FireBaseConfig';

export default function SignUp() {
  const navigation = useNavigation();
  const router = useRouter();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [name, setName] = React.useState('');

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, []);

  const CreateAccount = () => {
    if (email === '' || password === '' || name === '') {
      alert('Please fill in all fields');
      return;
    }

    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => {
        const user = userCredential.user;
        console.log(user);
      })
      .catch((error) => {
        const errorCode = error.code;
        const errorMessage = error.message;
        console.log(errorMessage);
      });
  };

  return (
    <ImageBackground
      source={require('../../../assets/images/Onboarding.png')} 
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.screenContainer}>
        <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color="black" />
        </TouchableOpacity>

        <Image 
          source={require('../../../assets/images/Frame.png')} 
          style={styles.image}
        />

        <Text style={styles.headerText}>Create a New Account</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            onChangeText={(value) => setName(value)}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Mail"
            onChangeText={(value) => setEmail(value)}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            secureTextEntry={true}
            style={styles.input}
            placeholder="Enter Password"
            onChangeText={(value) => setPassword(value)}
          />
        </View>

        <TouchableOpacity onPress={() => { CreateAccount(); router.replace('main/MainScreen'); }} style={styles.button}>
          <Text style={styles.buttonText}>Create Account</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace('auth/sign-in')}>
          <Text style={styles.createAccountText}>Sign In</Text>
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
    fontSize: 14,
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#F6F7F9',
    borderRadius: 8,
    padding: 12,
    fontFamily: 'OpenSauceTwo',
  },
  button: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
    marginTop: 36,
    backgroundColor: '#2f2f2f',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontFamily: 'OpenSauceTwo',
    fontSize: 16,
  },
  createAccountText: {
    color: Colors.Black,
    fontSize: 16,
    fontFamily: 'OpenSauceTwo',
    textAlign: 'center',
    marginTop: 24,
  },
});

