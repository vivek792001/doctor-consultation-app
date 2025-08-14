import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import {
  Text,
  Appbar,
  Surface,
  TextInput,
  Button,
  Divider,
  Chip,
  Avatar,
  Portal,
  Modal,
  IconButton,
  ActivityIndicator,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

const DisputeScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { disputeId } = route.params || {};
  const scrollViewRef = useRef(null);
  
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showAttachmentModal, setShowAttachmentModal] = useState(false);
  const [showImagePreview, setShowImagePreview] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  
  // Mock dispute data
  const [dispute, setDispute] = useState({
    id: disputeId || '1',
    title: 'Billing Discrepancy - Appointment #A12345',
    status: 'open', // open, under_review, resolved, closed
    createdAt: '2023-11-10T14:30:00Z',
    updatedAt: '2023-11-15T09:45:00Z',
    appointmentId: 'A12345',
    patientId: 'P789',
    patientName: 'David Wilson',
    patientAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    doctorId: 'D456',
    doctorName: 'Dr. John Smith',
    doctorAvatar: 'https://randomuser.me/api/portraits/men/1.jpg',
    amount: 75.00,
    description: 'I was charged for a 30-minute consultation, but the actual call lasted only 15 minutes. I believe I should be charged for the actual time used.',
    resolution: '',
    messages: [
      {
        id: 'm1',
        senderId: 'P789',
        senderType: 'patient',
        senderName: 'David Wilson',
        senderAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        content: 'I was charged for a 30-minute consultation, but the actual call lasted only 15 minutes. I believe I should be charged for the actual time used.',
        timestamp: '2023-11-10T14:30:00Z',
        attachments: [],
      },
      {
        id: 'm2',
        senderId: 'admin1',
        senderType: 'admin',
        senderName: 'Support Team',
        senderAvatar: 'https://randomuser.me/api/portraits/women/22.jpg',
        content: 'Thank you for bringing this to our attention. We will review the appointment details and get back to you shortly.',
        timestamp: '2023-11-10T15:45:00Z',
        attachments: [],
      },
      {
        id: 'm3',
        senderId: 'D456',
        senderType: 'doctor',
        senderName: 'Dr. John Smith',
        senderAvatar: 'https://randomuser.me/api/portraits/men/1.jpg',
        content: 'I understand your concern. While the video call lasted 15 minutes, I spent additional time reviewing your medical history and preparing notes before and after the call. Our policy is to charge for the scheduled time slot as it is reserved exclusively for you.',
        timestamp: '2023-11-11T10:20:00Z',
        attachments: [],
      },
      {
        id: 'm4',
        senderId: 'P789',
        senderType: 'patient',
        senderName: 'David Wilson',
        senderAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        content: 'I appreciate the explanation, but I was not informed about this policy when booking the appointment. Could you please share where this policy is documented?',
        timestamp: '2023-11-11T11:05:00Z',
        attachments: [],
      },
      {
        id: 'm5',
        senderId: 'admin1',
        senderType: 'admin',
        senderName: 'Support Team',
        senderAvatar: 'https://randomuser.me/api/portraits/women/22.jpg',
        content: 'I ve attached our terms of service which outlines our billing policy. The relevant section is highlighted on page 2. However, as a goodwill gesture, we can offer you a 25% refund for this appointment.',
        timestamp: '2023-11-12T09:30:00Z',
        attachments: [
          {
            id: 'a1',
            name: 'Terms_of_Service.pdf',
            type: 'application/pdf',
            url: 'https://example.com/terms.pdf',
            size: '1.2 MB',
          },
        ],
      },
      {
        id: 'm6',
        senderId: 'P789',
        senderType: 'patient',
        senderName: 'David Wilson',
        senderAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        content: 'Thank you for the document and the offer. I accept the 25% refund as resolution for this dispute.',
        timestamp: '2023-11-12T14:15:00Z',
        attachments: [],
      },
      {
        id: 'm7',
        senderId: 'admin1',
        senderType: 'admin',
        senderName: 'Support Team',
        senderAvatar: 'https://randomuser.me/api/portraits/women/22.jpg',
        content: 'Great! Weve processed the refund of $18.75 to your original payment method. It should reflect in your account within 3-5 business days. Is there anything else we can help you with?',
        timestamp: '2023-11-13T10:00:00Z',
        attachments: [
          {
            id: 'a2',
            name: 'Refund_Receipt.pdf',
            type: 'application/pdf',
            url: 'https://example.com/refund.pdf',
            size: '0.8 MB',
          },
        ],
      },
      {
        id: 'm8',
        senderId: 'P789',
        senderType: 'patient',
        senderName: 'David Wilson',
        senderAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        content: 'No, that resolves my concern. Thank you for handling this matter professionally.',
        timestamp: '2023-11-13T11:30:00Z',
        attachments: [],
      },
    ],
  });

  useEffect(() => {
    // Simulate loading dispute data from API
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages are added
    if (scrollViewRef.current && !loading) {
      setTimeout(() => {
        scrollViewRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [dispute.messages, loading]);

  const handleSendMessage = () => {
    if (message.trim() === '') return;
    
    setSending(true);
    
    // Simulate sending message to API
    setTimeout(() => {
      const newMessage = {
        id: `m${dispute.messages.length + 1}`,
        senderId: 'P789', // Assuming current user is the patient
        senderType: 'patient',
        senderName: 'David Wilson',
        senderAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
        content: message.trim(),
        timestamp: new Date().toISOString(),
        attachments: [],
      };
      
      setDispute(prev => ({
        ...prev,
        messages: [...prev.messages, newMessage],
        updatedAt: new Date().toISOString(),
      }));
      
      setMessage('');
      setSending(false);
    }, 1000);
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      
      if (result.type === 'success') {
        // Simulate sending document
        setSending(true);
        setShowAttachmentModal(false);
        
        setTimeout(() => {
          const newMessage = {
            id: `m${dispute.messages.length + 1}`,
            senderId: 'P789', // Assuming current user is the patient
            senderType: 'patient',
            senderName: 'David Wilson',
            senderAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
            content: 'I have attached a document for reference.',
            timestamp: new Date().toISOString(),
            attachments: [
              {
                id: `a${Date.now()}`,
                name: result.name,
                type: result.mimeType,
                url: result.uri,
                size: `${(result.size / (1024 * 1024)).toFixed(1)} MB`,
              },
            ],
          };
          
          setDispute(prev => ({
            ...prev,
            messages: [...prev.messages, newMessage],
            updatedAt: new Date().toISOString(),
          }));
          
          setSending(false);
        }, 1500);
      }
    } catch (err) {
      console.log('Document picking error:', err);
      setShowAttachmentModal(false);
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      
      if (!result.canceled) {
        // Simulate sending image
        setSending(true);
        setShowAttachmentModal(false);
        
        setTimeout(() => {
          const newMessage = {
            id: `m${dispute.messages.length + 1}`,
            senderId: 'P789', // Assuming current user is the patient
            senderType: 'patient',
            senderName: 'David Wilson',
            senderAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
            content: '',
            timestamp: new Date().toISOString(),
            attachments: [
              {
                id: `a${Date.now()}`,
                name: 'Image.jpg',
                type: 'image/jpeg',
                url: result.assets[0].uri,
                size: '1.0 MB', // Mock size
              },
            ],
          };
          
          setDispute(prev => ({
            ...prev,
            messages: [...prev.messages, newMessage],
            updatedAt: new Date().toISOString(),
          }));
          
          setSending(false);
        }, 1500);
      }
    } catch (err) {
      console.log('Image picking error:', err);
      setShowAttachmentModal(false);
    }
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (status !== 'granted') {
        alert('Sorry, we need camera permissions to take photos!');
        return;
      }
      
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });
      
      if (!result.canceled) {
        // Simulate sending image
        setSending(true);
        setShowAttachmentModal(false);
        
        setTimeout(() => {
          const newMessage = {
            id: `m${dispute.messages.length + 1}`,
            senderId: 'P789', // Assuming current user is the patient
            senderType: 'patient',
            senderName: 'David Wilson',
            senderAvatar: 'https://randomuser.me/api/portraits/men/32.jpg',
            content: '',
            timestamp: new Date().toISOString(),
            attachments: [
              {
                id: `a${Date.now()}`,
                name: 'Camera_Image.jpg',
                type: 'image/jpeg',
                url: result.assets[0].uri,
                size: '1.2 MB', // Mock size
              },
            ],
          };
          
          setDispute(prev => ({
            ...prev,
            messages: [...prev.messages, newMessage],
            updatedAt: new Date().toISOString(),
          }));
          
          setSending(false);
        }, 1500);
      }
    } catch (err) {
      console.log('Camera error:', err);
      setShowAttachmentModal(false);
    }
  };

  const handleCloseDispute = () => {
    // Simulate API call to close dispute
    setLoading(true);
    
    setTimeout(() => {
      setDispute(prev => ({
        ...prev,
        status: 'closed',
        updatedAt: new Date().toISOString(),
      }));
      
      setLoading(false);
    }, 1000);
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      // Today - show time only
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      // Yesterday
      return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays < 7) {
      // Within a week
      return `${diffDays} days ago, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      // More than a week ago
      return date.toLocaleDateString([], { year: 'numeric', month: 'short', day: 'numeric' });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return '#2196F3'; // Blue
      case 'under_review':
        return '#FF9800'; // Orange
      case 'resolved':
        return '#4CAF50'; // Green
      case 'closed':
        return '#9E9E9E'; // Grey
      default:
        return '#757575';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'open':
        return 'Open';
      case 'under_review':
        return 'Under Review';
      case 'resolved':
        return 'Resolved';
      case 'closed':
        return 'Closed';
      default:
        return 'Unknown';
    }
  };

  const renderMessageItem = (message, index) => {
    const isCurrentUser = message.senderType === 'patient';
    const isAdmin = message.senderType === 'admin';
    const isDoctor = message.senderType === 'doctor';
    const showAvatar = index === 0 || dispute.messages[index - 1].senderType !== message.senderType;
    
    return (
      <View
        key={message.id}
        style={[
          styles.messageContainer,
          isCurrentUser ? styles.userMessageContainer : styles.otherMessageContainer,
          isAdmin && styles.adminMessageContainer,
        ]}
      >
        {!isCurrentUser && showAvatar && (
          <Avatar.Image
            source={{ uri: message.senderAvatar }}
            size={36}
            style={styles.messageAvatar}
          />
        )}
        
        <View
          style={[
            styles.messageBubble,
            isCurrentUser ? styles.userMessageBubble : styles.otherMessageBubble,
            isAdmin && styles.adminMessageBubble,
            isDoctor && styles.doctorMessageBubble,
          ]}
        >
          {!isCurrentUser && showAvatar && (
            <Text style={styles.messageSender}>
              {message.senderName}
              {isAdmin && ' (Support)'}
              {isDoctor && ' (Doctor)'}
            </Text>
          )}
          
          {message.content.length > 0 && (
            <Text style={styles.messageText}>{message.content}</Text>
          )}
          
          {message.attachments.length > 0 && (
            <View style={styles.attachmentsContainer}>
              {message.attachments.map(attachment => {
                const isImage = attachment.type.startsWith('image/');
                
                return isImage ? (
                  <TouchableOpacity
                    key={attachment.id}
                    style={styles.imageAttachment}
                    onPress={() => {
                      setSelectedImage(attachment.url);
                      setShowImagePreview(true);
                    }}
                  >
                    <Image
                      source={{ uri: attachment.url }}
                      style={styles.attachmentImage}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    key={attachment.id}
                    style={styles.fileAttachment}
                    onPress={() => console.log('Open document:', attachment.url)}
                  >
                    <Ionicons
                      name="document-text"
                      size={24}
                      color="#2196F3"
                      style={styles.fileIcon}
                    />
                    <View style={styles.fileInfo}>
                      <Text style={styles.fileName} numberOfLines={1}>
                        {attachment.name}
                      </Text>
                      <Text style={styles.fileSize}>{attachment.size}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
          
          <Text style={styles.messageTime}>
            {formatTimestamp(message.timestamp)}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Appbar.Header>
          <Appbar.BackAction onPress={() => navigation.goBack()} />
          <Appbar.Content title="Dispute Details" />
        </Appbar.Header>
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading dispute details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : null}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <Appbar.Header>
          <Appbar.BackAction onPress={() => navigation.goBack()} />
          <Appbar.Content title="Dispute Details" />
          <Appbar.Action icon="dots-vertical" onPress={() => {}} />
        </Appbar.Header>
        
        <View style={styles.disputeHeaderContainer}>
          <Surface style={styles.disputeHeader}>
            <View style={styles.disputeTitleContainer}>
              <Text style={styles.disputeTitle} numberOfLines={2}>
                {dispute.title}
              </Text>
              
              <Chip
                mode="outlined"
                style={[
                  styles.statusChip,
                  { borderColor: getStatusColor(dispute.status) },
                ]}
                textStyle={{ color: getStatusColor(dispute.status) }}
              >
                {getStatusLabel(dispute.status)}
              </Chip>
            </View>
            
            <View style={styles.disputeInfoContainer}>
              <View style={styles.disputeInfoItem}>
                <Text style={styles.disputeInfoLabel}>Appointment ID:</Text>
                <Text style={styles.disputeInfoValue}>{dispute.appointmentId}</Text>
              </View>
              
              <View style={styles.disputeInfoItem}>
                <Text style={styles.disputeInfoLabel}>Created:</Text>
                <Text style={styles.disputeInfoValue}>
                  {new Date(dispute.createdAt).toLocaleDateString()}
                </Text>
              </View>
              
              <View style={styles.disputeInfoItem}>
                <Text style={styles.disputeInfoLabel}>Last Updated:</Text>
                <Text style={styles.disputeInfoValue}>
                  {new Date(dispute.updatedAt).toLocaleDateString()}
                </Text>
              </View>
              
              <View style={styles.disputeInfoItem}>
                <Text style={styles.disputeInfoLabel}>Amount in Dispute:</Text>
                <Text style={styles.disputeInfoValue}>${dispute.amount.toFixed(2)}</Text>
              </View>
            </View>
            
            <View style={styles.participantsContainer}>
              <View style={styles.participant}>
                <Avatar.Image
                  source={{ uri: dispute.patientAvatar }}
                  size={40}
                />
                <Text style={styles.participantName}>{dispute.patientName}</Text>
                <Text style={styles.participantRole}>Patient</Text>
              </View>
              
              <View style={styles.participantDivider}>
                <Ionicons name="arrow-forward" size={20} color="#BDBDBD" />
              </View>
              
              <View style={styles.participant}>
                <Avatar.Image
                  source={{ uri: dispute.doctorAvatar }}
                  size={40}
                />
                <Text style={styles.participantName}>{dispute.doctorName}</Text>
                <Text style={styles.participantRole}>Doctor</Text>
              </View>
            </View>
          </Surface>
        </View>
        
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
        >
          <View style={styles.disputeDescriptionContainer}>
            <Text style={styles.disputeDescriptionTitle}>Dispute Description:</Text>
            <Text style={styles.disputeDescription}>{dispute.description}</Text>
          </View>
          
          <Divider style={styles.divider} />
          
          <Text style={styles.messagesTitle}>Messages:</Text>
          
          {dispute.messages.map((msg, index) => renderMessageItem(msg, index))}
        </ScrollView>
        
        {dispute.status !== 'closed' ? (
          <View style={styles.inputContainer}>
            <TouchableOpacity
              style={styles.attachButton}
              onPress={() => setShowAttachmentModal(true)}
            >
              <Ionicons name="attach" size={24} color={colors.primary} />
            </TouchableOpacity>
            
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Type a message..."
              mode="outlined"
              multiline
              style={styles.input}
              disabled={sending}
            />
            
            {sending ? (
              <ActivityIndicator size={24} color={colors.primary} style={styles.sendingIndicator} />
            ) : (
              <TouchableOpacity
                style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
                onPress={handleSendMessage}
                disabled={!message.trim()}
              >
                <Ionicons
                  name="send"
                  size={24}
                  color={message.trim() ? colors.primary : '#BDBDBD'}
                />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <Surface style={styles.closedDisputeFooter}>
            <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
            <Text style={styles.closedDisputeText}>This dispute has been closed</Text>
          </Surface>
        )}
        
        {/* Attachment Modal */}
        <Portal>
          <Modal
            visible={showAttachmentModal}
            onDismiss={() => setShowAttachmentModal(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Attachment</Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setShowAttachmentModal(false)}
              />
            </View>
            
            <Divider />
            
            <View style={styles.attachmentOptions}>
              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handleTakePhoto}
              >
                <View style={[styles.attachmentIconContainer, { backgroundColor: '#E3F2FD' }]}>
                  <Ionicons name="camera" size={32} color="#2196F3" />
                </View>
                <Text style={styles.attachmentOptionText}>Camera</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handlePickImage}
              >
                <View style={[styles.attachmentIconContainer, { backgroundColor: '#FFF3E0' }]}>
                  <Ionicons name="images" size={32} color="#FF9800" />
                </View>
                <Text style={styles.attachmentOptionText}>Gallery</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={handlePickDocument}
              >
                <View style={[styles.attachmentIconContainer, { backgroundColor: '#E8F5E9' }]}>
                  <Ionicons name="document-text" size={32} color="#4CAF50" />
                </View>
                <Text style={styles.attachmentOptionText}>Document</Text>
              </TouchableOpacity>
            </View>
          </Modal>
        </Portal>
        
        {/* Image Preview Modal */}
        <Portal>
          <Modal
            visible={showImagePreview}
            onDismiss={() => setShowImagePreview(false)}
            contentContainerStyle={styles.imagePreviewContainer}
          >
            <IconButton
              icon="close"
              size={24}
              color="white"
              style={styles.closePreviewButton}
              onPress={() => setShowImagePreview(false)}
            />
            
            {selectedImage && (
              <Image
                source={{ uri: selectedImage }}
                style={styles.previewImage}
                resizeMode="contain"
              />
            )}
          </Modal>
        </Portal>
        
        {/* Close Dispute Button (only shown for open disputes) */}
        {dispute.status === 'open' && (
          <Portal>
            <View style={styles.closeDisputeButtonContainer}>
              <Button
                mode="contained"
                onPress={handleCloseDispute}
                style={styles.closeDisputeButton}
                icon="check-circle"
              >
                Close Dispute
              </Button>
            </View>
          </Portal>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#757575',
  },
  disputeHeaderContainer: {
    padding: 16,
    paddingTop: 8,
    paddingBottom: 8,
  },
  disputeHeader: {
    padding: 16,
    borderRadius: 8,
    elevation: 2,
  },
  disputeTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  disputeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  statusChip: {
    height: 28,
  },
  disputeInfoContainer: {
    marginBottom: 16,
  },
  disputeInfoItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  disputeInfoLabel: {
    fontSize: 14,
    color: '#757575',
    width: 120,
  },
  disputeInfoValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  participantsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  participant: {
    alignItems: 'center',
    flex: 1,
  },
  participantDivider: {
    paddingHorizontal: 8,
  },
  participantName: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
  },
  participantRole: {
    fontSize: 12,
    color: '#757575',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 24,
  },
  disputeDescriptionContainer: {
    marginBottom: 16,
  },
  disputeDescriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  disputeDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  divider: {
    marginVertical: 16,
  },
  messagesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  messageContainer: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  adminMessageContainer: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    marginRight: 8,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 16,
    maxWidth: '80%',
  },
  userMessageBubble: {
    backgroundColor: '#E3F2FD',
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
  },
  adminMessageBubble: {
    backgroundColor: '#F5F5F5',
    borderBottomLeftRadius: 4,
  },
  doctorMessageBubble: {
    backgroundColor: '#E8F5E9',
    borderBottomLeftRadius: 4,
  },
  messageSender: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  messageTime: {
    fontSize: 10,
    color: '#9E9E9E',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  attachmentsContainer: {
    marginTop: 8,
  },
  imageAttachment: {
    marginBottom: 8,
  },
  attachmentImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
  },
  fileAttachment: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  fileIcon: {
    marginRight: 8,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '500',
  },
  fileSize: {
    fontSize: 12,
    color: '#757575',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  attachButton: {
    padding: 8,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    marginHorizontal: 8,
  },
  sendButton: {
    padding: 8,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendingIndicator: {
    padding: 8,
  },
  closedDisputeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#F5F5F5',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  closedDisputeText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#4CAF50',
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  attachmentOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 24,
  },
  attachmentOption: {
    alignItems: 'center',
  },
  attachmentIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  attachmentOptionText: {
    fontSize: 14,
  },
  imagePreviewContainer: {
    flex: 1,
    margin: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closePreviewButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1,
  },
  previewImage: {
    width: '90%',
    height: '70%',
  },
  closeDisputeButtonContainer: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  closeDisputeButton: {
    borderRadius: 24,
    paddingHorizontal: 16,
  },
});

export default DisputeScreen;