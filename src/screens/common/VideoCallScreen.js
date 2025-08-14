import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  BackHandler,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import {
  Text,
  IconButton,
  Portal,
  Dialog,
  Button,
  ActivityIndicator,
  Surface,
  Avatar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

// In a real app, we would import WebRTC libraries
// import { RTCPeerConnection, RTCView, mediaDevices } from 'react-native-webrtc';

const VideoCallScreen = ({ navigation, route }) => {
  const [isConnecting, setIsConnecting] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [endCallDialogVisible, setEndCallDialogVisible] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [connectionQuality, setConnectionQuality] = useState('good'); // 'poor', 'average', 'good'
  
  // Timer ref for call duration
  const timerRef = useRef(null);
  
  // Get appointment details from route params
  const { appointmentId } = route.params || {};
  
  // Mock appointment data
  const appointmentDetails = {
    id: appointmentId || '1',
    doctorName: 'Dr. John Smith',
    doctorSpecialization: 'Cardiologist',
    doctorImage: 'https://randomuser.me/api/portraits/men/1.jpg',
    patientName: 'David Wilson',
    patientImage: 'https://randomuser.me/api/portraits/men/32.jpg',
  };

  useEffect(() => {
    // Set up back button handler
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      setEndCallDialogVisible(true);
      return true;
    });
    
    // Simulate connection process
    const connectionTimer = setTimeout(() => {
      setIsConnecting(false);
      setIsConnected(true);
      
      // Start call duration timer
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
      
      // Simulate connection quality changes
      setRandomConnectionQuality();
    }, 3000);
    
    // Clean up
    return () => {
      backHandler.remove();
      clearTimeout(connectionTimer);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  // Simulate random connection quality changes
  const setRandomConnectionQuality = () => {
    const qualityInterval = setInterval(() => {
      const qualities = ['poor', 'average', 'good'];
      const randomQuality = qualities[Math.floor(Math.random() * qualities.length)];
      setConnectionQuality(randomQuality);
    }, 10000); // Change every 10 seconds
    
    return () => clearInterval(qualityInterval);
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    // In a real app, we would mute the audio track
  };

  const toggleCamera = () => {
    setIsCameraOff(!isCameraOff);
    // In a real app, we would enable/disable the video track
  };

  const toggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);
    // In a real app, we would switch audio output
  };

  const switchCamera = () => {
    // In a real app, we would switch between front and back cameras
    Alert.alert('Camera Switched', 'Camera direction switched');
  };

  const endCall = () => {
    // In a real app, we would disconnect the WebRTC connection
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    // Navigate to post-call screen
    navigation.replace('PostCall', {
      appointmentId: appointmentDetails.id,
      callDuration,
    });
  };

  const toggleControlsVisibility = () => {
    setShowControls(!showControls);
  };

  const getConnectionQualityIcon = () => {
    switch (connectionQuality) {
      case 'poor':
        return { name: 'wifi-weak', color: '#F44336' };
      case 'average':
        return { name: 'wifi-strength-2', color: '#FF9800' };
      case 'good':
        return { name: 'wifi-strength-4', color: '#4CAF50' };
      default:
        return { name: 'wifi', color: '#FFFFFF' };
    }
  };

  const connectionIcon = getConnectionQualityIcon();

  return (
    <SafeAreaView style={styles.safeArea}>
      <TouchableOpacity
        activeOpacity={1}
        style={styles.container}
        onPress={toggleControlsVisibility}
      >
        {/* Remote video (doctor) - In a real app, this would be an RTCView */}
        <View style={styles.remoteVideoContainer}>
          {isConnected ? (
            <View style={styles.mockVideoContainer}>
              {/* This is a placeholder for the actual video stream */}
              <View style={styles.mockVideo}>
                {/* In a real app, this would be replaced with RTCView */}
                <Avatar.Image
                  source={{ uri: appointmentDetails.doctorImage }}
                  size={120}
                  style={styles.mockVideoAvatar}
                />
                <Text style={styles.mockVideoText}>{appointmentDetails.doctorName}</Text>
              </View>
            </View>
          ) : (
            <View style={styles.connectingContainer}>
              <ActivityIndicator size="large" color="#FFFFFF" />
              <Text style={styles.connectingText}>
                {isConnecting ? 'Connecting to doctor...' : 'Connection failed'}
              </Text>
            </View>
          )}
        </View>

        {/* Local video (patient) - In a real app, this would be an RTCView */}
        {isConnected && (
          <Surface style={styles.localVideoContainer}>
            {!isCameraOff ? (
              <View style={styles.localVideo}>
                {/* In a real app, this would be replaced with RTCView */}
                <Avatar.Image
                  source={{ uri: appointmentDetails.patientImage }}
                  size={60}
                  style={styles.localVideoAvatar}
                />
              </View>
            ) : (
              <View style={styles.cameraOffContainer}>
                <Ionicons name="videocam-off" size={24} color="#FFFFFF" />
                <Text style={styles.cameraOffText}>Camera Off</Text>
              </View>
            )}
          </Surface>
        )}

        {/* Call info and controls */}
        {showControls && isConnected && (
          <>
            {/* Top bar with call info */}
            <View style={styles.topBar}>
              <View style={styles.callInfoContainer}>
                <Text style={styles.doctorName}>{appointmentDetails.doctorName}</Text>
                <Text style={styles.callDuration}>{formatDuration(callDuration)}</Text>
              </View>
              <View style={styles.connectionQualityContainer}>
                <Ionicons name={connectionIcon.name} size={20} color={connectionIcon.color} />
              </View>
            </View>

            {/* Bottom controls */}
            <View style={styles.controlsContainer}>
              <View style={styles.controlsRow}>
                <TouchableOpacity
                  style={[styles.controlButton, isMuted && styles.controlButtonActive]}
                  onPress={toggleMute}
                >
                  <Ionicons
                    name={isMuted ? 'mic-off' : 'mic'}
                    size={24}
                    color="#FFFFFF"
                  />
                  <Text style={styles.controlText}>{isMuted ? 'Unmute' : 'Mute'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.controlButton, isCameraOff && styles.controlButtonActive]}
                  onPress={toggleCamera}
                >
                  <Ionicons
                    name={isCameraOff ? 'videocam-off' : 'videocam'}
                    size={24}
                    color="#FFFFFF"
                  />
                  <Text style={styles.controlText}>{isCameraOff ? 'Camera On' : 'Camera Off'}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.controlButton, isSpeakerOn && styles.controlButtonActive]}
                  onPress={toggleSpeaker}
                >
                  <Ionicons
                    name={isSpeakerOn ? 'volume-high' : 'volume-mute'}
                    size={24}
                    color="#FFFFFF"
                  />
                  <Text style={styles.controlText}>{isSpeakerOn ? 'Speaker' : 'Earpiece'}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.controlButton} onPress={switchCamera}>
                  <Ionicons name="camera-reverse" size={24} color="#FFFFFF" />
                  <Text style={styles.controlText}>Flip</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.endCallButton}
                onPress={() => setEndCallDialogVisible(true)}
              >
                <Ionicons name="call" size={32} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* End call confirmation dialog */}
        <Portal>
          <Dialog
            visible={endCallDialogVisible}
            onDismiss={() => setEndCallDialogVisible(false)}
            style={styles.dialog}
          >
            <Dialog.Title>End Call</Dialog.Title>
            <Dialog.Content>
              <Text>Are you sure you want to end this call?</Text>
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setEndCallDialogVisible(false)}>Cancel</Button>
              <Button onPress={endCall} textColor="#F44336">End Call</Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  remoteVideoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mockVideoContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  mockVideo: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  mockVideoAvatar: {
    backgroundColor: '#333',
  },
  mockVideoText: {
    color: '#FFFFFF',
    marginTop: 12,
    fontSize: 16,
  },
  connectingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  connectingText: {
    color: '#FFFFFF',
    marginTop: 16,
    fontSize: 16,
  },
  localVideoContainer: {
    position: 'absolute',
    top: 100,
    right: 20,
    width: 120,
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 5,
    backgroundColor: '#333',
  },
  localVideo: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  localVideoAvatar: {
    backgroundColor: '#555',
  },
  cameraOffContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#333',
  },
  cameraOffText: {
    color: '#FFFFFF',
    marginTop: 8,
    fontSize: 12,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  callInfoContainer: {
    flexDirection: 'column',
  },
  doctorName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  callDuration: {
    color: '#CCCCCC',
    fontSize: 14,
    marginTop: 4,
  },
  connectionQualityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  controlButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  controlButtonActive: {
    backgroundColor: '#6200ee',
  },
  controlText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 4,
  },
  endCallButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F44336',
    transform: [{ rotate: '135deg' }],
  },
  dialog: {
    backgroundColor: '#FFFFFF',
  },
});

export default VideoCallScreen;