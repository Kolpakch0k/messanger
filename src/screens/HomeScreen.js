/**
 * HomeScreen.js
 */
import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES, FONT } from '../constants/theme';
import SocketService from '../services/SocketService';
import StatusBadge from '../components/StatusBadge';
import Icon from '../components/Icon';
import Button from '../components/Button';

const HomeScreen = ({ navigation, route }) => {
  const { username } = route.params || {};
  const [users, setUsers] = useState([]);
  const [connected, setConnected] = useState(SocketService.isConnected());
  const [incoming, setIncoming] = useState(null);
  const myId = useRef(SocketService.getId());

  const refreshConnected = () => setConnected(SocketService.isConnected());

  const handleUsers = useCallback((list) => {
    const myCurrentId = SocketService.getId();
    myId.current = myCurrentId;
    setUsers(list.filter((u) => u.id !== myCurrentId));
  }, []);

  const handleIncoming = useCallback((data) => {
    setIncoming(data);
  }, []);

  useEffect(() => {
    SocketService.on('users:update', handleUsers);
    SocketService.on('call:incoming', handleIncoming);

    const onConnect = () => refreshConnected();
    const onDisconnect = () => refreshConnected();
    SocketService.on('connect', onConnect);
    SocketService.on('disconnect', onDisconnect);

    return () => {
      SocketService.off('users:update', handleUsers);
      SocketService.off('call:incoming', handleIncoming);
      SocketService.off('connect', onConnect);
      SocketService.off('disconnect', onDisconnect);
    };
  }, [handleUsers, handleIncoming]);

  const onCall = (user, callType) => {
    navigation.navigate('Call', {
      mode: 'outgoing',
      peerId: user.id,
      peerName: user.username,
      callType,
      myUsername: username,
    });
  };

  const acceptIncoming = () => {
    if (!incoming) return;
    const payload = incoming;
    setIncoming(null);
    navigation.navigate('Call', {
      mode: 'incoming',
      peerId: payload.from,
      peerName: payload.fromUsername,
      callType: payload.callType,
      offer: payload.offer,
      myUsername: username,
    });
  };

  const rejectIncoming = () => {
    if (incoming) SocketService.rejectCall(incoming.from);
    setIncoming(null);
  };

  const logout = () => {
    Alert.alert('Disconnect', 'Disconnect from the server?', [
      { text: 'CANCEL', style: 'cancel' },
      {
        text: 'DISCONNECT',
        style: 'destructive',
        onPress: () => {
          SocketService.disconnect();
          navigation.replace('Login');
        },
      },
    ]);
  };

  const renderUser = ({ item }) => (
    <View style={styles.userRow}>
      <View style={styles.userInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTxt}>{item.username.slice(0, 1).toUpperCase()}</Text>
        </View>
        <View>
          <Text style={styles.userName}>{item.username}</Text>
          <Text style={styles.userMeta}>ONLINE</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => onCall(item, 'audio')} activeOpacity={0.6}>
          <Icon name="phone" size={20} color={COLORS.black} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.iconBtn, styles.iconBtnPrimary]} onPress={() => onCall(item, 'video')} activeOpacity={0.6}>
          <Icon name="video" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.hello}>HELLO</Text>
          <Text style={styles.username}>{username}</Text>
        </View>
        <View style={styles.topRight}>
          <StatusBadge connected={connected} />
          <TouchableOpacity style={styles.logout} onPress={logout} activeOpacity={0.6}>
            <Icon name="logout" size={20} color={COLORS.black} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>USERS ON NETWORK</Text>
        <Text style={styles.sectionCount}>{users.length}</Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.id}
        renderItem={renderUser}
        contentContainerStyle={users.length === 0 ? styles.emptyWrap : { paddingBottom: 24 }}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>NO USERS ONLINE</Text>
            <Text style={styles.emptyText}>
              Open the app on another device connected to the same Wi-Fi.
            </Text>
          </View>
        }
      />

      <Modal visible={!!incoming} transparent animationType="fade" onRequestClose={rejectIncoming}>
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text style={styles.modalLabel}>INCOMING {incoming?.callType?.toUpperCase()} CALL</Text>
            <Text style={styles.modalName}>{incoming?.fromUsername}</Text>
            <View style={styles.modalDivider} />
            <View style={styles.modalActions}>
              <Button title="REJECT" variant="outline" onPress={rejectIncoming} style={{ flex: 1, marginRight: 8 }} />
              <Button title="ACCEPT" variant="primary" onPress={acceptIncoming} style={{ flex: 1, marginLeft: 8 }} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: SIZES.paddingL, paddingTop: SIZES.paddingM },
  hello: { fontSize: SIZES.fontXS, color: COLORS.textSecondary, letterSpacing: 2, fontWeight: FONT.semibold },
  username: { fontSize: SIZES.fontXL, color: COLORS.black, fontWeight: FONT.bold, marginTop: 4 },
  topRight: { alignItems: 'flex-end' },
  logout: { marginTop: 10, padding: 6 },
  divider: { height: SIZES.borderWidth, backgroundColor: COLORS.black, marginTop: SIZES.paddingM, marginHorizontal: SIZES.paddingL },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: SIZES.paddingL, marginTop: SIZES.paddingM, marginBottom: SIZES.paddingS },
  sectionTitle: { fontSize: SIZES.fontXS, color: COLORS.textSecondary, fontWeight: FONT.bold, letterSpacing: 2 },
  sectionCount: { fontSize: SIZES.fontL, color: COLORS.black, fontWeight: FONT.bold },
  userRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: SIZES.paddingL, paddingVertical: SIZES.paddingM },
  userInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: { width: 44, height: 44, backgroundColor: COLORS.black, alignItems: 'center', justifyContent: 'center', marginRight: SIZES.paddingM, borderRadius: SIZES.radiusMd },
  avatarTxt: { color: COLORS.white, fontSize: SIZES.fontL, fontWeight: FONT.bold },
  userName: { fontSize: SIZES.fontM, color: COLORS.black, fontWeight: FONT.semibold },
  userMeta: { fontSize: SIZES.fontXS, color: COLORS.textSecondary, letterSpacing: 1.5, fontWeight: FONT.semibold, marginTop: 2 },
  actions: { flexDirection: 'row' },
  iconBtn: { width: 44, height: 44, borderWidth: SIZES.borderWidth, borderColor: COLORS.black, alignItems: 'center', justifyContent: 'center', marginLeft: 8, borderRadius: SIZES.radiusMd },
  iconBtnPrimary: { backgroundColor: COLORS.black, borderColor: COLORS.black },
  sep: { height: SIZES.borderWidth, backgroundColor: COLORS.muted, marginHorizontal: SIZES.paddingL, opacity: 0.3 },
  emptyWrap: { flexGrow: 1, justifyContent: 'center' },
  empty: { alignItems: 'center', paddingHorizontal: SIZES.paddingL },
  emptyTitle: { fontSize: SIZES.fontM, color: COLORS.black, fontWeight: FONT.bold, letterSpacing: 2, marginBottom: 8 },
  emptyText: { fontSize: SIZES.fontS, color: COLORS.textSecondary, textAlign: 'center' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', paddingHorizontal: SIZES.paddingL },
  modal: { backgroundColor: COLORS.white, padding: SIZES.paddingL, borderRadius: SIZES.radiusMd },
  modalLabel: { fontSize: SIZES.fontXS, color: COLORS.textSecondary, letterSpacing: 2, fontWeight: FONT.bold },
  modalName: { fontSize: SIZES.fontXL, color: COLORS.black, fontWeight: FONT.bold, marginTop: 8 },
  modalDivider: { height: SIZES.borderWidth, backgroundColor: COLORS.black, marginVertical: SIZES.paddingM },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between' },
});

export default HomeScreen;
