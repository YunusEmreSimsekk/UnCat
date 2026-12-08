import { Stack } from "expo-router";
import { useFonts } from "expo-font";

export default function RootLayout() {

  useFonts({
    'OpenSauceTwo': require('../assets/fonts/OpenSauceTwo-Regular.ttf'),
    'OpenSauceTwo-Bold': require('../assets/fonts/OpenSauceTwo-Bold.ttf'),
    'OpenSauceTwo-Black': require('../assets/fonts/OpenSauceTwo-Black.ttf'),
    'OpenSauceTwo-ExtraBold': require('../assets/fonts/OpenSauceTwo-ExtraBold.ttf'),
    'OpenSauceTwo-Light': require('../assets/fonts/OpenSauceTwo-Light.ttf'),
    'OpenSauceTwo-Medium': require('../assets/fonts/OpenSauceTwo-Medium.ttf'),
    'OpenSauceTwo-SemiBold': require('../assets/fonts/OpenSauceTwo-SemiBold.ttf'),
    })

  return (
    <Stack>
      <Stack.Screen name="index" options={{
        headerShown: false,
      }}/>
    </Stack>
  );
}

