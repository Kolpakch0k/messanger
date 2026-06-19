/**
 * CallScreen.js
 * Audio/video call with WebRTC. Local PiP + remote fullscreen.
 */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, Platform, BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RTCView } from 'react-native-webrtc';
import { COLORS, SIZES, FONT } from '../constants/theme';
import Icon from '../components/Icon';
import SocketService from '../services/SocketService';
import WebRTCService from '../services/WebRTCService';

const CallScreen = ({ navigation, route }) => {
  const {
    mode = 'outgoing',  // 'outgoing' | 'incoming'
    peerId,
    peerName,
    callType = 'video',
    offer,
  } = route.params || {};

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(callType !== 'video');
  const [connectionState, setConnectionState] = useState('connecting');
  const [callDuration, setCallDuration] = useState(0);
  const callStartedAt = useRef(null);
  const durationTimer = useRef(null);
  const endedRef = useRef(false);

  const finishCall = useCallback((notifyRemote = true, reason) => {
    if (endedRef.current) return;
    endedRef.current = true;
    if (durationTimer.current) {
      clearInterval(durationTimer.current);
      durationTimer.current = null;
    }
    WebRTCService.endCall(notifyRemote);
    setLocalStream(null);
    setRemoteStream(null);
    if (navigation.canGoBack()) navigation.goBack();
  }, [navigation]);

  // Setup handlers + socket listeners
  useEffect(() => {
    WebRTCService.setHandlers({
      onLocalStream: (s) => setLocalStream(s),
      onRemoteStream: (s) => {
        setRemoteStream(s);
        if (!callStartedAt.current) {
          callStartedAt.current = Date.now();
          durationTimer.current = setInterval(() => {
            setCallDuration(Math.floor((Date.now() - callStartedAt.current) / 1000));
          }, 1000);
        }
      },
      onConnectionStateChange: (s) => {
        setConnectionState(s);
        if (s === 'connected') {
          if (!callStartedAt.current) {
            callStartedAt.current = Date.now();
            durationTimer.current = setInterval(() => {
              setCallDuration(Math.floor((Date.now() - callStartedAt.current) / 1000));
            }, 1000);
          }
        }
      },
      onEnd: () => finishCall(false),
    });

    const onAnswer = async ({ from, answer }) => {
      if (from === peerId) await WebRTCService.handleAnswer(answer);
    };
    const onIce = async ({ from, candidate }) => {
      if (from === peerId) await WebRTCService.addRemoteIceCandidate(candidate);
    };
    const onEnded = ({ from }) => {
      if (from === peerId) finishCall(false);
    };
    const onRejected = ({ from }) => {
      if (from === peerId) {
        Alert.alert('Call rejected', `${peerName} rejected the call.`);
        finishCall(false);
      }
    };

    SocketService.on('call:answered', onAnswer);
    SocketService.on('call:ice-candidate', onIce);
    SocketService.on('call:ended', onEnded);
    SocketService.on('call:rejected', onRejected);

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert('End call', 'Are you sure you want to end the call?', [
        { text: 'CANCEL', style: 'cancel' },
        { text: 'END', style: 'destructive', onPress: () => finishCall(true) },
      ]);
      return true;
    });

    // Kick off the call
    (async () => {
      try {
        if (mode === 'outgoing') {
          await WebRTCService.startCall(peerId, callType);
        } else {
          await WebRTCService.acceptCall(peerId, offer, callType);
        }
      } catch (e) {
        Alert.alert('Call error', e.message || 'Failed to start call.');
        finishCall(true);
      }
    })();

    return () => {
      SocketService.off('call:answered', onAnswer);
      SocketService.off('call:ice-candidate', onIce);
      SocketService.off('call:ended', onEnded);
      SocketService.off('call:rejected', onRejected);
      backHandler.remove();
      WebRTCService.endCall(false);
      if (durationTimer.current) clearInterval(durationTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peerId, mode, callType]);

  const onToggleMute = () => {
    const m = WebRTCService.toggleMute();
    setMuted(m);
  };

  const onToggleVideo = () => {
    if (callType !== 'video') return;
    const v = WebRTCService.toggleVideo();
    setVideoOff(v);
  };

  const onSwitchCamera = () => {
    WebRTCService.switchCamera();
  };

  const onEnd = () => finishCall(true);

  const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  const stateLabel = (() => {
    if (connectionState === 'connected') return formatTime(callDuration);
    if (connectionState === 'failed') return 'CONNECTION FAILED';
    if (mode === 'outgoing') return 'CALLING…';
    return 'CONNECTING…';
  })();

  const isAudioOnly = callType !== 'video';

  return (
    <View style={styles.root}>
      {/* Remote video / audio placeholder */}
      <View style={styles.remoteWrap}>
        {!isAudioOnly && remoteStream ? (
          <RTCView
            streamURL={remoteStream.toURL()}
            style={styles.remoteVideo}
            objectFit="cover"
            mirror={false}
          />
        ) : (
          <View style={styles.audioBg}>
            <View style={styles.bigAvatar}>
              <Text style={styles.bigAvatarTxt}>
                {peerName ? peerName.slice(0, 1).toUpperCase() : '?'}
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Local PiP (only for video) */}
      {!isAudioOnly && localStream ? (
        <View style={styles.pip}>
          {videoOff ? (
            <View style={styles.pipOff}>
              <Icon name="video-off" size={24} color={COLORS.white} />
            </View>
          ) : (
            <RTCView
              streamURL={localStream.toURL()}
              style={styles.pipVideo}
              objectFit="cover"
              mirror={true}
              zOrder={1}
            />
          )}
        </View>
      ) : null}

      {/* Top info */}
      <SafeAreaView style={styles.topInfo} edges={['top']}>
        <View style={styles.topInfoInner}>
          <Text style={styles.peerLabel}>{isAudioOnly ? 'AUDIO CALL' : 'VIDEO CALL'}</Text>
          <Text style={styles.peerName}>{peerName}</Text>
          <Text style={styles.statusTxt}>{stateLabel}</Text>
        </View>
      </SafeAreaView>

      {/* Bottom controls */}
      <SafeAreaView style={styles.bottom} edges={['bottom']}>
        <View style={styles.controls}>
          <TouchableOpacity style={styles.ctrlBtn} onPress={onToggleMute} activeOpacity={0.7}>
            <Icon name={muted ? 'mic-off' : 'mic'} size={26} color={COLORS.white} />
          </TouchableOpacity>

          {!isAudioOnly && (
            <TouchableOpacity style={styles.ctrlBtn} onPress={onToggleVideo} activeOpacity={0.7}>
              <Icon name={videoOff ? 'video-off' : 'video'} size={26} color={COLORS.white} />
            </TouchableOpacity>
          )}

          {!isAudioOnly && (
            <TouchableOpacity style={styles.ctrlBtn} onPress={onSwitchCamera} activeOpacity={0.7}>
              <Icon name="switch-camera" size={26} color={COLORS.white} />
            </TouchableOpacity>
          )}

          <TouchableOpacity style={[styles.ctrlBtn, styles.endBtn]} onPress={onEnd} activeOpacity={0.7}>
            <Icon name="end-call" size={26} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.black },
  remoteWrap: { ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.black },
  remoteVideo: { flex: 1, backgroundColor: COLORS.black },
  audioBg: { flex: 1, backgroundColor: COLORS.black, alignItems: 'center', justifyContent: 'center' },
  bigAvatar: {
    width: 140, height: 140,
    backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: SIZES.radiusMd,
  },
  bigAvatarTxt: { color: COLORS.black, fontSize: 64, fontWeight: FONT.bold },
  pip: {
    position: 'absolute',
    top: 80,
    right: 16,
    width: 110,
    height: 160,
    backgroundColor: COLORS.black,
    borderWidth: SIZES.borderWidth,
    borderColor: COLORS.white,
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
  },
  pipVideo: { flex: 1 },
  pipOff: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.black },
  topInfo: { position: 'absolute', top: 0, left: 0, right: 0 },
  topInfoInner: { paddingHorizontal: SIZES.paddingL, paddingTop: SIZES.paddingM },
  peerLabel: {
    color: COLORS.white,
    fontSize: SIZES.fontXS,
    letterSpacing: 2,
    fontWeight: FONT.bold,
    opacity: 0.85,
  },
  peerName: {
    color: COLORS.white,
    fontSize: SIZES.fontXL,
    fontWeight: FONT.bold,
    marginTop: 4,
  },
  statusTxt: {
    color: COLORS.white,
    fontSize: SIZES.fontS,
    marginTop: 4,
    opacity: 0.85,
    fontWeight: FONT.semibold,
    letterSpacing: 1,
  },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: SIZES.paddingL,
    paddingHorizontal: SIZES.paddingL,
  },
  ctrlBtn: {
    width: 60, height: 60,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
    borderRadius: SIZES.radiusMd,
    borderWidth: SIZES.borderWidth,
    borderColor: COLORS.white,
  },
  endBtn: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
});

export default CallScreen;
