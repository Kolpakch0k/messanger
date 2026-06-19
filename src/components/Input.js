/**
 * Input.js - Bottom-border flat input.
 */
import React from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { COLORS, SIZES, FONT } from '../constants/theme';

const Input = ({ label, value, onChangeText, placeholder, autoCapitalize = 'none', keyboardType = 'default', maxLength }) => {
  return (
    <View style={styles.wrap}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.muted}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        maxLength={maxLength}
        underlineColorAndroid="transparent"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { marginBottom: SIZES.paddingM },
  label: {
    color: COLORS.textSecondary,
    fontSize: SIZES.fontXS,
    fontWeight: FONT.semibold,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  input: {
    fontSize: SIZES.fontM,
    color: COLORS.black,
    paddingVertical: 10,
    borderBottomWidth: SIZES.borderWidth,
    borderBottomColor: COLORS.black,
  },
});

export default Input;
