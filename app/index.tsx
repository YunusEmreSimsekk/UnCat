import { Text, View, StyleSheet } from "react-native";
import Login from '../components/Login';
import { auth } from './../configs/FireBaseConfig';
import { useRouter, useNavigationContainerRef } from "expo-router";
import React, { useEffect, useState } from "react";

export default function Index() {
  const router = useRouter();
  const navigationRef = useNavigationContainerRef();
  const [isReady, setIsReady] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    const timeout = setTimeout(() => setIsReady(true), 0); 
    return () => clearTimeout(timeout);
  }, []);

   useEffect(() => {
   if (isReady && user) {
     router.replace('/main/MainScreen');
    }
   }, [isReady, user, router]);

  return (
    <View style={{ flex: 1 }}>
      {user ? null : <Login />}
    </View>
  );
}
