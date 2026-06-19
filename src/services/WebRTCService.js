/**
 * WebRTCService.js
 * Manages RTCPeerConnection lifecycle for LAN calls.
 */

import {
  RTCPeerConnection,
  RTCIceCandidate,
  RTCSessionDescription,
  mediaDevices,
} from 'react-native-webrtc';
import SocketService from './SocketService';

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

class WebRTCService {
  constructor() {
    this.pc = null;
    this.localStream = null;
    this.remoteStream = null;
    this.remotePeerId = null;
    this.callType = 'video';
    this.pendingCandidates = [];
    this.handlers = {
      onLocalStream: null,
      onRemoteStream: null,
      onConnectionStateChange: null,
      onEnd: null,
    };
  }

  setHandlers(h) {
    this.handlers = { ...this.handlers, ...h };
  }

  async _createPeerConnection() {
    const pc = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
      iceCandidatePoolSize: 10,
    });

    pc.addEventListener('icecandidate', (event) => {
      if (event.candidate && this.remotePeerId) {
        SocketService.sendIceCandidate(this.remotePeerId, event.candidate);
      }
    });

    pc.addEventListener('track', (event) => {
      if (event.streams && event.streams[0]) {
        this.remoteStream = event.streams[0];
        this.handlers.onRemoteStream && this.handlers.onRemoteStream(this.remoteStream);
      }
    });

    pc.addEventListener('connectionstatechange', () => {
      const state = pc.connectionState;
      this.handlers.onConnectionStateChange &&
        this.handlers.onConnectionStateChange(state);
      if (state === 'failed' || state === 'closed') {
        this.handlers.onEnd && this.handlers.onEnd();
      }
    });

    return pc;
  }

  async _getLocalMedia(callType) {
    const constraints = {
      audio: true,
      video:
        callType === 'video'
          ? {
              facingMode: 'user',
              width: { ideal: 640 },
              height: { ideal: 480 },
              frameRate: { ideal: 24 },
            }
          : false,
    };
    const stream = await mediaDevices.getUserMedia(constraints);
    this.localStream = stream;
    this.handlers.onLocalStream && this.handlers.onLocalStream(stream);
    return stream;
  }

  async startCall(remotePeerId, callType = 'video') {
    this.remotePeerId = remotePeerId;
    this.callType = callType;
    this.pc = await this._createPeerConnection();
    const stream = await this._getLocalMedia(callType);
    stream.getTracks().forEach((track) => this.pc.addTrack(track, stream));

    const offer = await this.pc.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: callType === 'video',
    });
    await this.pc.setLocalDescription(offer);
    SocketService.sendOffer(remotePeerId, offer, callType);
  }

  async acceptCall(remotePeerId, offer, callType = 'video') {
    this.remotePeerId = remotePeerId;
    this.callType = callType;
    this.pc = await this._createPeerConnection();
    const stream = await this._getLocalMedia(callType);
    stream.getTracks().forEach((track) => this.pc.addTrack(track, stream));

    await this.pc.setRemoteDescription(new RTCSessionDescription(offer));
    for (const c of this.pendingCandidates) {
      try {
        await this.pc.addIceCandidate(new RTCIceCandidate(c));
      } catch (e) {}
    }
    this.pendingCandidates = [];

    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    SocketService.sendAnswer(remotePeerId, answer);
  }

  async handleAnswer(answer) {
    if (!this.pc) return;
    try {
      await this.pc.setRemoteDescription(new RTCSessionDescription(answer));
      for (const c of this.pendingCandidates) {
        try { await this.pc.addIceCandidate(new RTCIceCandidate(c)); } catch (e) {}
      }
      this.pendingCandidates = [];
    } catch (e) {
      console.warn('handleAnswer error', e);
    }
  }

  async addRemoteIceCandidate(candidate) {
    if (!candidate) return;
    if (!this.pc || !this.pc.remoteDescription || !this.pc.remoteDescription.type) {
      this.pendingCandidates.push(candidate);
      return;
    }
    try {
      await this.pc.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (e) {
      console.warn('addIceCandidate error', e);
    }
  }

  toggleMute() {
    if (!this.localStream) return false;
    const tracks = this.localStream.getAudioTracks();
    if (tracks.length === 0) return false;
    const enabled = !tracks[0].enabled;
    tracks.forEach((t) => (t.enabled = enabled));
    return !enabled; // true means MUTED
  }

  toggleVideo() {
    if (!this.localStream) return false;
    const tracks = this.localStream.getVideoTracks();
    if (tracks.length === 0) return false;
    const enabled = !tracks[0].enabled;
    tracks.forEach((t) => (t.enabled = enabled));
    return !enabled; // true means VIDEO OFF
  }

  switchCamera() {
    if (!this.localStream) return;
    const tracks = this.localStream.getVideoTracks();
    if (tracks.length > 0 && typeof tracks[0]._switchCamera === 'function') {
      tracks[0]._switchCamera();
    }
  }

  endCall(notifyRemote = true) {
    try {
      if (notifyRemote && this.remotePeerId) {
        SocketService.endCall(this.remotePeerId);
      }
    } catch (e) {}
    try {
      if (this.localStream) {
        this.localStream.getTracks().forEach((t) => t.stop());
        this.localStream.release && this.localStream.release();
      }
    } catch (e) {}
    try { if (this.pc) this.pc.close(); } catch (e) {}
    this.localStream = null;
    this.remoteStream = null;
    this.pc = null;
    this.remotePeerId = null;
    this.pendingCandidates = [];
  }
}

const webrtcService = new WebRTCService();
export default webrtcService;
