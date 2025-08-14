import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput as RNTextInput,
} from 'react-native';
import {
  Text,
  Avatar,
  IconButton,
  Surface,
  Button,
  Menu,
  Divider,
  Portal,
  Modal,
  ActivityIndicator,
  Chip,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

// Mock data for chat messages
const initialMessages = [
  {
    id: '1',
    text: 'Hello Dr. Smith, I\'ve been experiencing chest pain for the last few days.',
    sender: 'patient',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    status: 'read',
  },
  {
    id: '2',
    text: 'Hello David. I\'m sorry to hear that. Can you describe the pain? Is it sharp or dull? Does it come and go or is it constant?',
    sender: 'doctor',
    timestamp: new Date(Date.now() - 3600000 * 1.9).toISOString(), // 1.9 hours ago
    status: 'read',
  },
  {
    id: '3',
    text: 'It\'s a sharp pain, mostly on the left side of my chest. It comes and goes, especially when I\'m physically active.',
    sender: 'patient',
    timestamp: new Date(Date.now() - 3600000 * 1.8).toISOString(), // 1.8 hours ago
    status: 'read',
  },
  {
    id: '4',
    text: 'Do you have any history of heart problems or high blood pressure?',
    sender: 'doctor',
    timestamp: new Date(Date.now() - 3600000 * 1.7).toISOString(), // 1.7 hours ago
    status: 'read',
  },
  {
    id: '5',
    text: 'No, but my father had a heart attack at 50.',
    sender: 'patient',
    timestamp: new Date(Date.now() - 3600000 * 1.6).toISOString(), // 1.6 hours ago
    status: 'read',
  },
  {
    id: '6',
    text: 'I see. Have you taken any medications for the pain?',
    sender: 'doctor',
    timestamp: new Date(Date.now() - 3600000 * 1.5).toISOString(), // 1.5 hours ago
    status: 'read',
  },
  {
    id: '7',
    text: 'Just some over-the-counter pain relievers, but they don\'t help much.',
    sender: 'patient',
    timestamp: new Date(Date.now() - 3600000 * 1.4).toISOString(), // 1.4 hours ago
    status: 'read',
  },
  {
    id: '8',
    text: 'I\'ve also attached my recent blood test results.',
    sender: 'patient',
    timestamp: new Date(Date.now() - 3600000 * 1.3).toISOString(), // 1.3 hours ago
    status: 'read',
    attachment: {
      type: 'document',
      name: 'blood_test_results.pdf',
      size: '1.2 MB',
      url: 'https://example.com/blood_test_results.pdf',
    },
  },
  {
    id: '9',
    text: 'Thank you for sharing. I\'ve reviewed your results. Based on your symptoms and family history, I recommend scheduling an in-person appointment for an ECG and further evaluation.',
    sender: 'doctor',
    timestamp: new Date(Date.now() - 3600000 * 1).toISOString(), // 1 hour ago
    status: 'read',
  },
];

const ChatScreen = ({ navigation, route }) => {
  const [messages, setMessages] = useState(initialMessages);
  const [inputText, setInputText] = useState('');
  const [isAttachMenuVisible, setIsAttachMenuVisible] = useState(false);
  const [isImagePickerVisible, setIsImagePickerVisible] = useState(false);
  const [isDocumentPickerVisible, setIsDocumentPickerVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  
  const flatListRef = useRef(null);
  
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
    isOnline: true,
  };

  useEffect(() => {
    // Scroll to bottom when messages change
    if (flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
    
    // Simulate doctor typing
    const typingTimeout = setTimeout(() => {
      setIsTyping(true);
      
      // Simulate doctor response after typing
      const responseTimeout = setTimeout(() => {
        setIsTyping(false);
        const newMessage = {
          id: (messages.length + 1).toString(),
          text: 'Is there anything else you\'d like to discuss during our appointment?',
          sender: 'doctor',
          timestamp: new Date().toISOString(),
          status: 'sent',
        };
        setMessages(prev => [...prev, newMessage]);
      }, 3000);
      
      return () => clearTimeout(responseTimeout);
    }, 10000);
    
    return () => clearTimeout(typingTimeout);
  }, [messages]);

  const handleSend = () => {
    if (inputText.trim() === '') return;
    
    const newMessage = {
      id: (messages.length + 1).toString(),
      text: inputText.trim(),
      sender: 'patient',
      timestamp: new Date().toISOString(),
      status: 'sending',
    };
    
    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    
    // Simulate message sending delay
    setTimeout(() => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === newMessage.id ? { ...msg, status: 'sent' } : msg
        )
      );
      
      // Simulate message delivered status
      setTimeout(() => {
        setMessages(prev =>
          prev.map(msg =>
            msg.id === newMessage.id ? { ...msg, status: 'delivered' } : msg
          )
        );
        
        // Simulate message read status
        setTimeout(() => {
          setMessages(prev =>
            prev.map(msg =>
              msg.id === newMessage.id ? { ...msg, status: 'read' } : msg
            )
          );
        }, 1000);
      }, 1000);
    }, 1000);
  };

  const handleAttachment = (type) => {
    setIsAttachMenuVisible(false);
    
    if (type === 'image') {
      setIsImagePickerVisible(true);
    } else if (type === 'document') {
      setIsDocumentPickerVisible(true);
    } else if (type === 'camera') {
      // In a real app, we would open the camera
      // For now, we'll simulate sending an image
      simulateSendingAttachment('image');
    }
  };

  const simulateSendingAttachment = (type) => {
    setIsLoading(true);
    setIsImagePickerVisible(false);
    setIsDocumentPickerVisible(false);
    
    // Simulate delay for attachment upload
    setTimeout(() => {
      const newMessage = {
        id: (messages.length + 1).toString(),
        text: type === 'image' ? 'Here\'s an image of the affected area.' : 'Here\'s my medical report.',
        sender: 'patient',
        timestamp: new Date().toISOString(),
        status: 'sent',
        attachment: {
          type,
          name: type === 'image' ? 'chest_pain_area.jpg' : 'medical_report.pdf',
          size: type === 'image' ? '2.4 MB' : '1.8 MB',
          url: type === 'image' ? 'https://example.com/chest_pain_area.jpg' : 'https://example.com/medical_report.pdf',
        },
      };
      
      setMessages(prev => [...prev, newMessage]);
      setIsLoading(false);
    }, 2000);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessageStatus = (status) => {
    switch (status) {
      case 'sending':
        return <Ionicons name="time-outline" size={12} color="#999" />;
      case 'sent':
        return <Ionicons name="checkmark" size={12} color="#999" />;
      case 'delivered':
        return <Ionicons name="checkmark-done" size={12} color="#999" />;
      case 'read':
        return <Ionicons name="checkmark-done" size={12} color="#6200ee" />;
      default:
        return null;
    }
  };

  const renderAttachment = (attachment) => {
    if (!attachment) return null;
    
    if (attachment.type === 'image') {
      return (
        <View style={styles.attachmentContainer}>
          <Image
            source={{ uri: 'https://via.placeholder.com/300x200' }} // Placeholder image
            style={styles.attachmentImage}
            resizeMode="cover"
          />
          <View style={styles.attachmentInfo}>
            <Text style={styles.attachmentName}>{attachment.name}</Text>
            <Text style={styles.attachmentSize}>{attachment.size}</Text>
          </View>
        </View>
      );
    } else if (attachment.type === 'document') {
      return (
        <View style={styles.documentContainer}>
          <Ionicons name="document-text" size={40} color="#6200ee" />
          <View style={styles.documentInfo}>
            <Text style={styles.documentName}>{attachment.name}</Text>
            <Text style={styles.documentSize}>{attachment.size}</Text>
          </View>
          <IconButton icon="download" size={20} onPress={() => {}} />
        </View>
      );
    }
    
    return null;
  };

  const renderMessage = ({ item }) => {
    const isPatientMessage = item.sender === 'patient';
    
    return (
      <View
        style={[
          styles.messageContainer,
          isPatientMessage ? styles.patientMessageContainer : styles.doctorMessageContainer,
        ]}
      >
        {!isPatientMessage && (
          <Avatar.Image
            source={{ uri: appointmentDetails.doctorImage }}
            size={36}
            style={styles.messageAvatar}
          />
        )}
        
        <View
          style={[
            styles.messageBubble,
            isPatientMessage ? styles.patientMessageBubble : styles.doctorMessageBubble,
          ]}
        >
          {renderAttachment(item.attachment)}
          
          <Text style={styles.messageText}>{item.text}</Text>
          
          <View style={styles.messageFooter}>
            <Text style={styles.messageTime}>{formatTime(item.timestamp)}</Text>
            {isPatientMessage && renderMessageStatus(item.status)}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : null}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Chat header */}
        <Surface style={styles.header}>
          <View style={styles.headerContent}>
            <IconButton
              icon="arrow-left"
              size={24}
              onPress={() => navigation.goBack()}
            />
            
            <View style={styles.headerUserInfo}>
              <Avatar.Image
                source={{ uri: appointmentDetails.doctorImage }}
                size={40}
              />
              
              <View style={styles.headerTextContainer}>
                <Text style={styles.headerName}>{appointmentDetails.doctorName}</Text>
                <View style={styles.onlineStatusContainer}>
                  <View
                    style={[
                      styles.onlineStatusDot,
                      appointmentDetails.isOnline ? styles.onlineStatusDotActive : {},
                    ]}
                  />
                  <Text style={styles.headerStatus}>
                    {appointmentDetails.isOnline ? 'Online' : 'Offline'}
                  </Text>
                </View>
              </View>
            </View>
            
            <View style={styles.headerActions}>
              <IconButton
                icon="video"
                size={24}
                onPress={() => navigation.navigate('VideoCall', { appointmentId: appointmentDetails.id })}
              />
              <IconButton
                icon="dots-vertical"
                size={24}
                onPress={() => {}}
              />
            </View>
          </View>
        </Surface>

        {/* Chat messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesContainer}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />
        
        {/* Typing indicator */}
        {isTyping && (
          <View style={styles.typingContainer}>
            <Avatar.Image
              source={{ uri: appointmentDetails.doctorImage }}
              size={24}
              style={styles.typingAvatar}
            />
            <Text style={styles.typingText}>Dr. Smith is typing...</Text>
          </View>
        )}

        {/* Input area */}
        <Surface style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.attachButton}
            onPress={() => setIsAttachMenuVisible(true)}
          >
            <Ionicons name="attach" size={24} color="#6200ee" />
          </TouchableOpacity>
          
          <RNTextInput
            style={styles.input}
            placeholder="Type a message..."
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Ionicons
              name="send"
              size={24}
              color={inputText.trim() ? '#FFFFFF' : '#CCCCCC'}
            />
          </TouchableOpacity>
        </Surface>

        {/* Attachment menu */}
        <Menu
          visible={isAttachMenuVisible}
          onDismiss={() => setIsAttachMenuVisible(false)}
          anchor={{ x: 20, y: 500 }}
          style={styles.attachMenu}
        >
          <Menu.Item
            onPress={() => handleAttachment('camera')}
            title="Camera"
            leadingIcon="camera"
          />
          <Menu.Item
            onPress={() => handleAttachment('image')}
            title="Gallery"
            leadingIcon="image"
          />
          <Menu.Item
            onPress={() => handleAttachment('document')}
            title="Document"
            leadingIcon="file-document"
          />
        </Menu>

        {/* Image picker modal */}
        <Portal>
          <Modal
            visible={isImagePickerVisible}
            onDismiss={() => setIsImagePickerVisible(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <Text style={styles.modalTitle}>Select Image</Text>
            <Divider style={styles.modalDivider} />
            
            <View style={styles.imageGrid}>
              {/* Mock image grid */}
              {Array.from({ length: 9 }).map((_, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.imageGridItem}
                  onPress={() => simulateSendingAttachment('image')}
                >
                  <Image
                    source={{ uri: `https://picsum.photos/100/100?random=${index}` }}
                    style={styles.imageGridImage}
                  />
                </TouchableOpacity>
              ))}
            </View>
            
            <Button
              mode="outlined"
              onPress={() => setIsImagePickerVisible(false)}
              style={styles.modalCancelButton}
            >
              Cancel
            </Button>
          </Modal>
        </Portal>

        {/* Document picker modal */}
        <Portal>
          <Modal
            visible={isDocumentPickerVisible}
            onDismiss={() => setIsDocumentPickerVisible(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <Text style={styles.modalTitle}>Select Document</Text>
            <Divider style={styles.modalDivider} />
            
            <View style={styles.documentList}>
              {/* Mock document list */}
              {[
                { name: 'Medical Report.pdf', size: '1.2 MB', date: '2023-10-15' },
                { name: 'Blood Test.pdf', size: '0.8 MB', date: '2023-10-10' },
                { name: 'Prescription.pdf', size: '0.5 MB', date: '2023-09-28' },
                { name: 'X-Ray Results.pdf', size: '3.2 MB', date: '2023-09-15' },
              ].map((doc, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.documentItem}
                  onPress={() => simulateSendingAttachment('document')}
                >
                  <Ionicons name="document-text" size={32} color="#6200ee" />
                  <View style={styles.documentItemInfo}>
                    <Text style={styles.documentItemName}>{doc.name}</Text>
                    <Text style={styles.documentItemDetails}>
                      {doc.size} • {doc.date}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            
            <Button
              mode="outlined"
              onPress={() => setIsDocumentPickerVisible(false)}
              style={styles.modalCancelButton}
            >
              Cancel
            </Button>
          </Modal>
        </Portal>

        {/* Loading indicator */}
        <Portal>
          <Modal
            visible={isLoading}
            onDismiss={() => {}}
            contentContainerStyle={styles.loadingContainer}
            dismissable={false}
          >
            <ActivityIndicator size="large" color="#6200ee" />
            <Text style={styles.loadingText}>Uploading attachment...</Text>
          </Modal>
        </Portal>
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
  header: {
    elevation: 4,
    backgroundColor: '#FFFFFF',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  headerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 8,
  },
  headerTextContainer: {
    marginLeft: 12,
  },
  headerName: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  onlineStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  onlineStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#999',
    marginRight: 4,
  },
  onlineStatusDotActive: {
    backgroundColor: '#4CAF50',
  },
  headerStatus: {
    fontSize: 12,
    color: '#666',
  },
  headerActions: {
    flexDirection: 'row',
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  messageContainer: {
    marginBottom: 16,
    flexDirection: 'row',
    maxWidth: '80%',
  },
  patientMessageContainer: {
    alignSelf: 'flex-end',
    justifyContent: 'flex-end',
  },
  doctorMessageContainer: {
    alignSelf: 'flex-start',
  },
  messageAvatar: {
    marginRight: 8,
    alignSelf: 'flex-end',
  },
  messageBubble: {
    borderRadius: 16,
    padding: 12,
    maxWidth: '100%',
  },
  patientMessageBubble: {
    backgroundColor: '#6200ee',
    borderBottomRightRadius: 4,
  },
  doctorMessageBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    color: '#333',
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 4,
  },
  messageTime: {
    fontSize: 10,
    color: '#999',
    marginRight: 4,
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  typingAvatar: {
    marginRight: 8,
  },
  typingText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#FFFFFF',
    elevation: 4,
  },
  attachButton: {
    padding: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 120,
    marginHorizontal: 8,
  },
  sendButton: {
    backgroundColor: '#6200ee',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#E0E0E0',
  },
  attachMenu: {
    marginLeft: 16,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 8,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalDivider: {
    marginBottom: 16,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  imageGridItem: {
    width: '32%',
    aspectRatio: 1,
    marginBottom: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  imageGridImage: {
    width: '100%',
    height: '100%',
  },
  documentList: {
    marginBottom: 16,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  documentItemInfo: {
    marginLeft: 12,
    flex: 1,
  },
  documentItemName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  documentItemDetails: {
    fontSize: 12,
    color: '#666',
  },
  modalCancelButton: {
    marginTop: 8,
  },
  loadingContainer: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 40,
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  attachmentContainer: {
    marginBottom: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  attachmentImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
  },
  attachmentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  attachmentName: {
    fontSize: 12,
    color: '#333',
  },
  attachmentSize: {
    fontSize: 10,
    color: '#999',
  },
  documentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
  },
  documentInfo: {
    flex: 1,
    marginLeft: 8,
  },
  documentName: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  documentSize: {
    fontSize: 12,
    color: '#666',
  },
});

export default ChatScreen;