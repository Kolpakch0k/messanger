/**
 * SocketService.js
 * Wrapper around socket.io-client.
 */

import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.serverUrl = null;
  }

  connect(serverUrl) {
    return new Promise((resolve, reject) => {
      try {
        if (this.socket && this.socket.connected && this.serverUrl === serverUrl) {
          resolve(this.socket);
          return;
        }
        this.disconnect();
        this.serverUrl = serverUrl;
        this.socket = io(serverUrl, {
          transports: ['websocket'],
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
          timeout: 8000,
        });

        const onConnect = () => {
          this.socket.off('connect_error', onError);
          resolve(this.socket);
        };
        const onError = (err) => {
          this.socket.off('connect', onConnect);
          reject(err);
        };

        this.socket.once('connect', onConnect);
        this.socket.once('connect_error', onError);
      } catch (e) {
        reject(e);
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected() {
    return !!(this.socket && this.socket.connected);
  }

  getId() {
    return this.socket ? this.socket.id : null;
  }

  registerUser(username) {
    return new Promise((resolve, reject) => {
      if (!this.socket) return reject(new Error('Not connected'));
      this.socket.emit('user:register', { username }, (resp) => {
        if (resp && resp.ok) resolve(resp);
        else reject(new Error(resp && resp.error ? resp.error : 'Registration failed'));
      });
    });
  }

  on(event, handler) {
    if (!this.socket) return;
    this.socket.on(event, handler);
  }

  off(event, handler) {
    if (!this.socket) return;
    if (handler) this.socket.off(event, handler);
    else this.socket.off(event);
  }

  emit(event, payload) {
    if (!this.socket) return;
    this.socket.emit(event, payload);
  }

  sendOffer(to, offer, callType) {
    this.emit('call:offer', { to, offer, callType });
  }
  sendAnswer(to, answer) {
    this.emit('call:answer', { to, answer });
  }
  sendIceCandidate(to, candidate) {
    this.emit('call:ice-candidate', { to, candidate });
  }
  rejectCall(to) {
    this.emit('call:reject', { to });
  }
  endCall(to) {
    this.emit('call:end', { to });
  }
}

const socketService = new SocketService();
export default socketService;
