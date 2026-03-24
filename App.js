import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import AppNavigator from './src/navigation/AppNavigator';

const App = () => {
  return (
    <>
      <SafeAreaProvider>
        <AppNavigator />
      </SafeAreaProvider>
      <Toast />
    </>
  );
};

export default App;
