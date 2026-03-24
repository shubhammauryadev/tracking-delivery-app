import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Toast from 'react-native-toast-message';
import { loginWithEmail } from '../services/authService';
import FormInput from '../components/FormInput';
import { loginSchema } from '../validation/loginSchema';

const LoginScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: yupResolver(loginSchema),
    mode: 'onTouched',
  });

  const handleLogin = async ({ email, password }) => {
    setLoading(true);

    try {
      await loginWithEmail(email.trim(), password);
      Toast.show({
        type: 'success',
        text1: 'Login successful',
      });
    } catch (error) {
      let msg = '';
      if (error.code === 'auth/email-already-in-use') {
        msg = 'That email address is already in use!';
      }

      if (error.code === 'auth/invalid-email') {
        msg = 'That email address is invalid!';
      }
      if (error.code === 'auth/user-not-found') {
        msg = 'User not found!';
      }
      if (error.code === 'auth/invalid-credential') {
        msg = 'Invalid credentials!';
      }
      Toast.show({
        type: 'error',
        text1: 'Login failed',
        text2: msg || 'An error occurred',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Driver Login</Text>

      <FormInput
        control={control}
        name="email"
        error={errors.email}
        textInputProps={{
          placeholder: 'Email',
          autoCapitalize: 'none',
          autoCorrect: false,
          keyboardType: 'email-address',
        }}
      />

      <FormInput
        control={control}
        name="password"
        error={errors.password}
        isPassword={true}
        textInputProps={{
          placeholder: 'Password',
          autoCapitalize: 'none',
          autoCorrect: false,
        }}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit(handleLogin)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Login</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.linkText}>Don't have an account? Register</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#0066cc',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#808080',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  error: {
    color: '#d93025',
    marginBottom: 15,
    textAlign: 'center',
  },
  linkText: {
    marginTop: 18,
    textAlign: 'center',
    color: '#0066cc',
    fontSize: 15,
    fontWeight: '600',
  },
});

export default LoginScreen;
