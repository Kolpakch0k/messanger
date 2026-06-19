/**
 * Button.js - Flat solid rectangle button.
 */
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { COLORS, SIZES, FONT } from '../constants/theme';

const Button = ({ title, onPress, variant = 'primary', disabled = false, loading = false, style, textStyle, icon }) => {
  const base = [styles.btn];
  const txt = [styles.txt];
  if (variant === 'primary') { base.push(styles.primary); txt.push(styles.primaryTxt); }
  else if (variant === 'secondary') { base.push(styles.secondary); txt.push(styles.secondaryTxt); }
  else { base.push(styles.outline); txt.push(styles.outlineTxt); }
  if (disabled || loading) base.push(styles.disabled);

  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} disabled={disabled || loading} style={[base, style]}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? COLORS.white : COLORS.black} />
      ) : (
        <View style={styles.row}>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <Text style={[txt, textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: { paddingVertical: 14, paddingHorizontal: SIZES.paddingM, borderRadius: SIZES.radiusMd, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { marginRight: 8 },
  primary: { backgroundColor: COLORS.black },
  primaryTxt: { color: COLORS.white, fontSize: SIZES.fontM, fontWeight: FONT.semibold, letterSpacing: 0.3 },
  secondary: { backgroundColor: COLORS.accent },
  secondaryTxt: { color: COLORS.white, fontSize: SIZES.fontM, fontWeight: FONT.semibold, letterSpacing: 0.3 },
  outline: { backgroundColor: COLORS.white, borderWidth: SIZES.borderWidth, borderColor: COLORS.black },
  outlineTxt: { color: COLORS.black, fontSize: SIZES.fontM, fontWeight: FONT.semibold },
  txt: { textAlign: 'center' },
  disabled: { opacity: 0.4 },
});

export default Button;
