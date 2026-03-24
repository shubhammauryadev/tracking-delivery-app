import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Controller } from 'react-hook-form';
import * as Icons from 'react-native-heroicons/outline';

const FormInput = ({
  control,
  name,
  label,
  rules,
  error,
  textInputProps,
  isPassword,
}) => {
  const [isSecure, setIsSecure] = useState(isPassword);

  return (
    <View style={styles.fieldContainer}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({ field: { onChange, onBlur, value } }) => (
          <View style={styles.inputContainer}>
            <TextInput
              style={[
                styles.input,
                error ? styles.inputError : null,
                isPassword ? { paddingRight: 60 } : null,
              ]}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              secureTextEntry={isSecure}
              {...textInputProps}
            />
            {isPassword && (
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setIsSecure(!isSecure)}
              >
                {!isSecure ? (
                  <Icons.EyeIcon size={24} color="black" />
                ) : (
                  <Icons.EyeSlashIcon size={24} color="black" />
                )}
              </TouchableOpacity>
            )}
          </View>
        )}
      />

      {error ? <Text style={styles.errorText}>{error.message}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#222',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    color: '#111',
  },
  inputError: {
    borderColor: '#d93025',
  },
  errorText: {
    color: '#d93025',
    marginTop: 6,
    fontSize: 13,
  },
  inputContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  eyeButton: {
    position: 'absolute',
    right: 15,
    padding: 5,
  },
  eyeText: {
    color: '#0066cc',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default FormInput;
