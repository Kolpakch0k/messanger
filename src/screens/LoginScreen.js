/**
 * LoginScreen.js
 */
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, SIZES, FONT } from '../constants/theme';
import { DEFAULT_SERVER_URL } from '../constants/config';
import Input from '../components/Input';
import Button from '../components/Button';
import SocketService from '../services/SocketService';

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const u = await AsyncStorage.getItem('username');
        const s = await AsyncStorage.getItem('serverUrl');
        if (u) setUsername(u);
        if (s) setServerUrl(s);
      } catch (e) {}
    })();
  }, []);

  const onContinue = async () => {
    const u = username.trim();
    const s = serverUrl.trim();
    if (!u) {
      Alert.alert('Username required', 'Please enter a username.');
      return;
    }
    if (!s.startsWith('http://') && !s.startsWith('https://')) {
      Alert.alert('Invalid Server URL', 'URL must start with http:// or https://');
      return;
    }
    setLoading(true);
    try {
      await SocketService.connect(s);
      await SocketService.registerUser(u);
      await AsyncStorage.setItem('username', u);
      await AsyncStorage.setItem('serverUrl', s);
      setLoading(false);
      navigation.replace('Home', { username: u, serverUrl: s });
    } catch (e) {
      setLoading(false);
      Alert.alert('Connection failed', e.message || 'Could not connect to server.');
      SocketService.disconnect();
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={styles.brand}>LOCAL</Text>
            <Text style={styles.brandBold}>MESSENGER</Text>
            <View style={styles.divider} />
            <Text style={styles.tag}>LAN — PEER TO PEER — NO CLOUD</Text>
          </View>

          <View style={styles.form}>
            <Input
              label="Server address"
              value={serverUrl}
              onChangeText={setServerUrl}
              placeholder="http://192.168.1.10:3000"
              autoCapitalize="none"
              keyboardType="url"
            />
            <Input
              label="Username"
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your username"
              maxLength={32}
            />

            <Button
              title="CONNECT"
              onPress={onContinue}
              loading={loading}
              variant="primary"
              style={{ marginTop: SIZES.paddingS }}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Make sure your device is on the same Wi-Fi as the signaling server.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  flex: { flex: 1 },
  container: { flexGrow: 1, padding: SIZES.paddingL, justifyContent: 'space-between' },
  header: { marginTop: SIZES.paddingL },
  brand: { fontSize: SIZES.fontXXL, color: COLORS.black, fontWeight: FONT.regular, letterSpacing: 4 },
  brandBold: { fontSize: SIZES.fontXXL, color: COLORS.black, fontWeight: FONT.bold, letterSpacing: 4 },
  divider: { width: 48, height: 2, backgroundColor: COLORS.black, marginVertical: SIZES.paddingM },
  tag: { fontSize: SIZES.fontXS, color: COLORS.textSecondary, letterSpacing: 2, fontWeight: FONT.semibold },
  form: { marginVertical: SIZES.paddingL },
  footer: { paddingBottom: SIZES.paddingM },
  footerText: { fontSize: SIZES.fontXS, color: COLORS.textSecondary, letterSpacing: 1 },
});

export default LoginScreen;
