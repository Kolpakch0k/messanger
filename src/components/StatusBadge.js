/**
 * StatusBadge.js - Connection status visual indicator.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SIZES, FONT } from '../constants/theme';

const StatusBadge = ({ connected }) => {
  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: connected ? COLORS.accent : COLORS.black }]} />
      <Text style={styles.text}>{connected ? 'CONNECTED' : 'OFFLINE'}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 8, height: 8, marginRight: 8 },
  text: { fontSize: SIZES.fontXS, color: COLORS.black, fontWeight: FONT.bold, letterSpacing: 1.5 },
});

export default StatusBadge;
