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
import FormInput from '../components/FormInput';
import { registerWithEmail } from '../services/authService';
import { registerSchema } from '../validation/registerSchema';

const RegisterScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
    resolver: yupResolver(registerSchema),
    mode: 'onTouched',
  });

  const handleRegister = async ({ email, password }) => {
    setLoading(true);

    try {
      await registerWithEmail(email.trim(), password);
      Toast.show({
        type: 'success',
        text1: 'Registration successful',
      });
    } catch (error) {
      let msg = '';
      if (error.code === 'auth/email-already-in-use') {
        console.log('That email address is already in use!');
        msg = 'That email address is already in use!';
      }

      if (error.code === 'auth/invalid-email') {
        console.log('That email address is invalid!');
        msg = 'That email address is invalid!';
      }
      Toast.show({
        type: 'error',
        text1: 'Registration failed',
        text2: msg || 'An error occurred',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>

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

      <FormInput
        control={control}
        name="confirmPassword"
        error={errors.confirmPassword}
        isPassword={true}
        textInputProps={{
          placeholder: 'Confirm Password',
          autoCapitalize: 'none',
          autoCorrect: false,
        }}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit(handleRegister)}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Register</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.linkText}>Already have an account? Login</Text>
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

export default RegisterScreen;
