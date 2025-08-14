import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Card,
  Title,
  Paragraph,
  Button,
  Searchbar,
  Divider,
  List,
  Avatar,
  Chip,
  Badge,
  ActivityIndicator,
  useTheme,
  Dialog,
  Portal,
  IconButton,
  Appbar,
  SegmentedButtons,
  TextInput,
} from 'react-native-paper';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for disputes
const mockDisputes = [
  {
    id: 'disp1',
    patientId: 'p7',
    patientName: 'David Wilson',
    patientEmail: 'david.wilson@example.com',
    doctorId: 'd2',
    doctorName: 'Dr. Michael Chen',
    doctorSpecialization: 'Neurologist',
    reason: 'Appointment cancelled but not refunded',
    description: 'I had an appointment scheduled for August 15th which was cancelled by the doctor. I have not received my refund yet.',
    date: '2023-08-17',
    status: 'pending',
    amount: 90,
    appointmentId: 'a7',
    transactionId: 'txn_789012345',
    attachments: [
      { id: 'att1', name: 'Appointment Confirmation.pdf', url: 'https://example.com/attachment1.pdf' },
      { id: 'att2', name: 'Cancellation Email.pdf', url: 'https://example.com/attachment2.pdf' },
    ],
    messages: [
      {
        id: 'msg1',
        sender: 'patient',
        senderName: 'David Wilson',
        message: 'I had an appointment scheduled for August 15th which was cancelled by the doctor. I have not received my refund yet.',
        timestamp: '2023-08-17T10:30:00Z',
      },
    ],
  },
  {
    id: 'disp2',
    patientId: 'p6',
    patientName: 'Olivia Taylor',
    patientEmail: 'olivia.taylor@example.com',
    doctorId: 'd1',
    doctorName: 'Dr. Lisa Wong',
    doctorSpecialization: 'Dermatologist',
    reason: 'Doctor unavailable during scheduled time',
    description: 'I waited for 30 minutes in the video call but the doctor never joined. I want a refund or a rescheduled appointment.',
    date: '2023-08-16',
    status: 'resolved',
    resolution: 'Appointment rescheduled',
    resolutionDate: '2023-08-17',
    amount: 75,
    appointmentId: 'a6',
    transactionId: 'txn_678901234',
    attachments: [
      { id: 'att1', name: 'Call Log Screenshot.jpg', url: 'https://example.com/attachment3.jpg' },
    ],
    messages: [
      {
        id: 'msg1',
        sender: 'patient',
        senderName: 'Olivia Taylor',
        message: 'I waited for 30 minutes in the video call but the doctor never joined. I want a refund or a rescheduled appointment.',
        timestamp: '2023-08-16T14:20:00Z',
      },
      {
        id: 'msg2',
        sender: 'doctor',
        senderName: 'Dr. Lisa Wong',
        message: 'I apologize for the inconvenience. I had an emergency with another patient. I can reschedule your appointment at your convenience.',
        timestamp: '2023-08-16T16:45:00Z',
      },
      {
        id: 'msg3',
        sender: 'admin',
        senderName: 'Admin',
        message: 'We have rescheduled your appointment for August 20th at 2:00 PM. Please let us know if this works for you.',
        timestamp: '2023-08-17T09:15:00Z',
      },
      {
        id: 'msg4',
        sender: 'patient',
        senderName: 'Olivia Taylor',
        message: 'That works for me. Thank you for resolving this issue.',
        timestamp: '2023-08-17T10:30:00Z',
      },
    ],
  },
  {
    id: 'disp3',
    patientId: 'p3',
    patientName: 'Michael Johnson',
    patientEmail: 'michael.johnson@example.com',
    doctorId: 'd3',
    doctorName: 'Dr. Sarah Johnson',
    doctorSpecialization: 'Cardiologist',
    reason: 'Incorrect diagnosis and prescription',
    description: 'The doctor prescribed medication that caused severe side effects. I had to visit the ER. I want a refund and compensation for the ER visit.',
    date: '2023-08-15',
    status: 'in_progress',
    amount: 50,
    appointmentId: 'a3',
    transactionId: 'txn_345678901',
    attachments: [
      { id: 'att1', name: 'Prescription.pdf', url: 'https://example.com/attachment4.pdf' },
      { id: 'att2', name: 'ER Bill.pdf', url: 'https://example.com/attachment5.pdf' },
      { id: 'att3', name: 'Medical Report.pdf', url: 'https://example.com/attachment6.pdf' },
    ],
    messages: [
      {
        id: 'msg1',
        sender: 'patient',
        senderName: 'Michael Johnson',
        message: 'The doctor prescribed medication that caused severe side effects. I had to visit the ER. I want a refund and compensation for the ER visit.',
        timestamp: '2023-08-15T09:45:00Z',
      },
      {
        id: 'msg2',
        sender: 'admin',
        senderName: 'Admin',
        message: 'We are sorry to hear about your experience. We are investigating this matter and will get back to you soon.',
        timestamp: '2023-08-15T11:20:00Z',
      },
      {
        id: 'msg3',
        sender: 'doctor',
        senderName: 'Dr. Sarah Johnson',
        message: 'I apologize for the inconvenience. The medication I prescribed is standard for your condition, but some patients may experience side effects. I would like to schedule a follow-up appointment to discuss alternative treatments.',
        timestamp: '2023-08-16T14:30:00Z',
      },
    ],
  },
  {
    id: 'disp4',
    patientId: 'p4',
    patientName: 'Sophia Martinez',
    patientEmail: 'sophia.martinez@example.com',
    doctorId: 'd4',
    doctorName: 'Dr. James Wilson',
    doctorSpecialization: 'Orthopedic Surgeon',
    reason: 'Poor quality of video consultation',
    description: 'The video quality was very poor and the audio kept cutting out. I couldn\'t properly communicate with the doctor.',
    date: '2023-08-14',
    status: 'resolved',
    resolution: 'Partial refund issued',
    resolutionDate: '2023-08-15',
    amount: 85,
    refundAmount: 40,
    appointmentId: 'a4',
    transactionId: 'txn_456789012',
    attachments: [],
    messages: [
      {
        id: 'msg1',
        sender: 'patient',
        senderName: 'Sophia Martinez',
        message: 'The video quality was very poor and the audio kept cutting out. I couldn\'t properly communicate with the doctor.',
        timestamp: '2023-08-14T10:15:00Z',
      },
      {
        id: 'msg2',
        sender: 'admin',
        senderName: 'Admin',
        message: 'We apologize for the technical issues. We will investigate and get back to you.',
        timestamp: '2023-08-14T11:30:00Z',
      },
      {
        id: 'msg3',
        sender: 'admin',
        senderName: 'Admin',
        message: 'After reviewing the call logs, we can confirm there were technical issues on our end. We will issue a partial refund of $40.',
        timestamp: '2023-08-15T09:45:00Z',
      },
      {
        id: 'msg4',
        sender: 'patient',
        senderName: 'Sophia Martinez',
        message: 'Thank you for the partial refund. I appreciate your prompt resolution.',
        timestamp: '2023-08-15T14:20:00Z',
      },
    ],
  },
];

const DisputesScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [disputes, setDisputes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [detailsDialogVisible, setDetailsDialogVisible] = useState(false);
  const [resolveDialogVisible, setResolveDialogVisible] = useState(false);
  const [resolution, setResolution] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [replyDialogVisible, setReplyDialogVisible] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  
  const theme = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    // In a real app, we would fetch data from an API
    // For now, we'll use mock data
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setDisputes(mockDisputes);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      loadData();
      setRefreshing(false);
    }, 1000);
  };

  const handleViewDisputeDetails = (disputeId) => {
    const dispute = disputes.find(d => d.id === disputeId);
    if (dispute) {
      setSelectedDispute(dispute);
      setDetailsDialogVisible(true);
    }
  };

  const handleResolveDispute = () => {
    setResolveDialogVisible(true);
    if (selectedDispute) {
      setRefundAmount(selectedDispute.amount.toString());
    }
  };

  const handleConfirmResolution = () => {
    if (!resolution) {
      alert('Please provide a resolution description');
      return;
    }

    // In a real app, we would call an API to resolve the dispute
    // For now, we'll just update the dispute status
    const updatedDisputes = disputes.map(dispute => {
      if (dispute.id === selectedDispute.id) {
        return {
          ...dispute,
          status: 'resolved',
          resolution,
          resolutionDate: new Date().toISOString().split('T')[0],
          refundAmount: refundAmount ? parseFloat(refundAmount) : 0,
        };
      }
      return dispute;
    });
    
    setDisputes(updatedDisputes);
    setResolveDialogVisible(false);
    setDetailsDialogVisible(false);
    setResolution('');
    setRefundAmount('');
  };

  const handleReplyToDispute = () => {
    setReplyDialogVisible(true);
  };

  const handleSendReply = () => {
    if (!replyMessage) {
      alert('Please enter a message');
      return;
    }

    // In a real app, we would call an API to send the reply
    // For now, we'll just update the dispute messages
    const updatedDisputes = disputes.map(dispute => {
      if (dispute.id === selectedDispute.id) {
        const newMessage = {
          id: `msg${dispute.messages.length + 1}`,
          sender: 'admin',
          senderName: 'Admin',
          message: replyMessage,
          timestamp: new Date().toISOString(),
        };

        return {
          ...dispute,
          status: dispute.status === 'pending' ? 'in_progress' : dispute.status,
          messages: [...dispute.messages, newMessage],
        };
      }
      return dispute;
    });
    
    setDisputes(updatedDisputes);
    setReplyDialogVisible(false);
    setReplyMessage('');
    
    // Update the selected dispute to show the new message
    const updatedDispute = updatedDisputes.find(d => d.id === selectedDispute.id);
    setSelectedDispute(updatedDispute);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved':
        return theme.colors.success || '#4CAF50';
      case 'pending':
        return theme.colors.warning || '#FF9800';
      case 'in_progress':
        return theme.colors.notification || '#2196F3';
      default:
        return theme.colors.text;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'in_progress':
        return 'In Progress';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const formatCurrency = (amount) => {
    return `$${amount.toLocaleString()}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
  };

  const filteredDisputes = disputes.filter(dispute => {
    const matchesSearch = 
      dispute.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dispute.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dispute.reason.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || dispute.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading disputes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Disputes" />
        <Appbar.Action icon="refresh" onPress={onRefresh} />
      </Appbar.Header>

      <Searchbar
        placeholder="Search by patient, doctor, reason..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
      />

      <SegmentedButtons
        value={statusFilter}
        onValueChange={setStatusFilter}
        buttons={[
          { value: 'all', label: 'All' },
          { value: 'pending', label: 'Pending' },
          { value: 'in_progress', label: 'In Progress' },
          { value: 'resolved', label: 'Resolved' },
        ]}
        style={styles.segmentedButtons}
      />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        style={styles.scrollView}
      >
        {filteredDisputes.length > 0 ? (
          filteredDisputes.map((dispute) => (
            <Card key={dispute.id} style={styles.disputeCard}>
              <Card.Content>
                <View style={styles.disputeHeader}>
                  <View style={styles.disputeInfo}>
                    <Text style={styles.disputeReason}>{dispute.reason}</Text>
                    <Text style={styles.disputeParties}>
                      {dispute.patientName} vs {dispute.doctorName}
                    </Text>
                  </View>
                  <Chip
                    style={[styles.statusChip, { backgroundColor: getStatusColor(dispute.status) + '20' }]}
                    textStyle={{ color: getStatusColor(dispute.status) }}
                  >
                    {getStatusLabel(dispute.status)}
                  </Chip>
                </View>

                <Divider style={styles.divider} />

                <View style={styles.disputeDetails}>
                  <View style={styles.disputeDetailRow}>
                    <Text style={styles.disputeDetailLabel}>Date:</Text>
                    <Text style={styles.disputeDetailValue}>{formatDate(dispute.date)}</Text>
                  </View>
                  <View style={styles.disputeDetailRow}>
                    <Text style={styles.disputeDetailLabel}>Amount:</Text>
                    <Text style={styles.disputeDetailValue}>{formatCurrency(dispute.amount)}</Text>
                  </View>
                  {dispute.status === 'resolved' && dispute.resolution && (
                    <View style={styles.disputeDetailRow}>
                      <Text style={styles.disputeDetailLabel}>Resolution:</Text>
                      <Text style={styles.disputeDetailValue}>{dispute.resolution}</Text>
                    </View>
                  )}
                  {dispute.status === 'resolved' && dispute.refundAmount && (
                    <View style={styles.disputeDetailRow}>
                      <Text style={styles.disputeDetailLabel}>Refund:</Text>
                      <Text style={styles.disputeDetailValue}>{formatCurrency(dispute.refundAmount)}</Text>
                    </View>
                  )}
                </View>

                <Paragraph style={styles.disputeDescription} numberOfLines={2}>
                  {dispute.description}
                </Paragraph>

                <View style={styles.disputeActions}>
                  <Button
                    mode="outlined"
                    icon="eye"
                    onPress={() => handleViewDisputeDetails(dispute.id)}
                    style={styles.actionButton}
                  >
                    View Details
                  </Button>
                  {dispute.status !== 'resolved' && (
                    <Button
                      mode="contained"
                      icon="check"
                      onPress={() => {
                        setSelectedDispute(dispute);
                        handleResolveDispute();
                      }}
                      style={[styles.actionButton, styles.resolveButton]}
                    >
                      Resolve
                    </Button>
                  )}
                </View>
              </Card.Content>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="alert-circle-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              No {statusFilter !== 'all' ? statusFilter : ''} disputes found
            </Text>
            {searchQuery ? (
              <Button
                mode="outlined"
                onPress={() => setSearchQuery('')}
                style={styles.clearSearchButton}
              >
                Clear Search
              </Button>
            ) : null}
          </View>
        )}
      </ScrollView>

      <Portal>
        {/* Dispute Details Dialog */}
        <Dialog
          visible={detailsDialogVisible}
          onDismiss={() => setDetailsDialogVisible(false)}
          style={styles.detailsDialog}
        >
          <Dialog.Title>Dispute Details</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScrollArea}>
            <ScrollView>
              {selectedDispute && (
                <View style={styles.disputeDetailsContainer}>
                  <View style={styles.disputeDetailHeader}>
                    <Text style={styles.disputeDetailTitle}>{selectedDispute.reason}</Text>
                    <Chip
                      style={[styles.statusChip, { backgroundColor: getStatusColor(selectedDispute.status) + '20' }]}
                      textStyle={{ color: getStatusColor(selectedDispute.status) }}
                    >
                      {getStatusLabel(selectedDispute.status)}
                    </Chip>
                  </View>

                  <Divider style={styles.detailsDivider} />

                  <Text style={styles.sectionTitle}>Dispute Information</Text>
                  <List.Item
                    title="Date Filed"
                    description={formatDate(selectedDispute.date)}
                    left={props => <List.Icon {...props} icon="calendar" />}
                  />
                  <List.Item
                    title="Amount in Dispute"
                    description={formatCurrency(selectedDispute.amount)}
                    left={props => <List.Icon {...props} icon="cash" />}
                  />
                  <List.Item
                    title="Transaction ID"
                    description={selectedDispute.transactionId}
                    left={props => <List.Icon {...props} icon="credit-card" />}
                  />
                  <List.Item
                    title="Appointment ID"
                    description={selectedDispute.appointmentId}
                    left={props => <List.Icon {...props} icon="calendar-check" />}
                  />

                  {selectedDispute.status === 'resolved' && (
                    <>
                      <Text style={styles.sectionTitle}>Resolution</Text>
                      <List.Item
                        title="Resolution Date"
                        description={formatDate(selectedDispute.resolutionDate)}
                        left={props => <List.Icon {...props} icon="calendar-check" />}
                      />
                      <List.Item
                        title="Resolution"
                        description={selectedDispute.resolution}
                        left={props => <List.Icon {...props} icon="check-circle" />}
                      />
                      {selectedDispute.refundAmount && (
                        <List.Item
                          title="Refund Amount"
                          description={formatCurrency(selectedDispute.refundAmount)}
                          left={props => <List.Icon {...props} icon="cash-refund" />}
                        />
                      )}
                    </>
                  )}

                  <Text style={styles.sectionTitle}>Patient Information</Text>
                  <List.Item
                    title="Name"
                    description={selectedDispute.patientName}
                    left={props => <List.Icon {...props} icon="account" />}
                  />
                  <List.Item
                    title="Email"
                    description={selectedDispute.patientEmail}
                    left={props => <List.Icon {...props} icon="email" />}
                  />

                  <Text style={styles.sectionTitle}>Doctor Information</Text>
                  <List.Item
                    title="Name"
                    description={selectedDispute.doctorName}
                    left={props => <List.Icon {...props} icon="doctor" />}
                  />
                  <List.Item
                    title="Specialization"
                    description={selectedDispute.doctorSpecialization}
                    left={props => <List.Icon {...props} icon="medical-bag" />}
                  />

                  {selectedDispute.attachments && selectedDispute.attachments.length > 0 && (
                    <>
                      <Text style={styles.sectionTitle}>Attachments</Text>
                      {selectedDispute.attachments.map((attachment) => (
                        <List.Item
                          key={attachment.id}
                          title={attachment.name}
                          description="Click to view"
                          left={props => <List.Icon {...props} icon="file-document" />}
                          right={props => <List.Icon {...props} icon="open-in-new" />}
                          onPress={() => console.log('View attachment:', attachment.url)}
                          style={styles.attachmentItem}
                        />
                      ))}
                    </>
                  )}

                  <Text style={styles.sectionTitle}>Messages</Text>
                  {selectedDispute.messages.map((message) => (
                    <Card key={message.id} style={[styles.messageCard, styles[`${message.sender}Message`]]}>
                      <Card.Content>
                        <View style={styles.messageHeader}>
                          <Text style={styles.messageSender}>{message.senderName}</Text>
                          <Text style={styles.messageTime}>{formatTimestamp(message.timestamp)}</Text>
                        </View>
                        <Text style={styles.messageText}>{message.message}</Text>
                      </Card.Content>
                    </Card>
                  ))}
                </View>
              )}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setDetailsDialogVisible(false)}>Close</Button>
            {selectedDispute && selectedDispute.status !== 'resolved' && (
              <>
                <Button
                  mode="outlined"
                  onPress={handleReplyToDispute}
                  style={styles.replyButton}
                >
                  Reply
                </Button>
                <Button
                  mode="contained"
                  onPress={handleResolveDispute}
                  style={styles.resolveButton}
                >
                  Resolve
                </Button>
              </>
            )}
          </Dialog.Actions>
        </Dialog>

        {/* Resolve Dispute Dialog */}
        <Dialog
          visible={resolveDialogVisible}
          onDismiss={() => setResolveDialogVisible(false)}
        >
          <Dialog.Title>Resolve Dispute</Dialog.Title>
          <Dialog.Content>
            {selectedDispute && (
              <>
                <Paragraph style={styles.resolveDialogText}>
                  Please provide details on how this dispute was resolved.
                </Paragraph>
                
                <TextInput
                  label="Resolution"
                  value={resolution}
                  onChangeText={setResolution}
                  mode="outlined"
                  style={styles.resolutionInput}
                  placeholder="e.g., Full refund issued, Appointment rescheduled, etc."
                />
                
                <TextInput
                  label="Refund Amount (if applicable)"
                  value={refundAmount}
                  onChangeText={setRefundAmount}
                  mode="outlined"
                  style={styles.resolutionInput}
                  keyboardType="numeric"
                  placeholder={`0 - ${selectedDispute.amount}`}
                  right={<TextInput.Affix text="$" />}
                />
              </>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setResolveDialogVisible(false)}>Cancel</Button>
            <Button
              mode="contained"
              onPress={handleConfirmResolution}
              style={styles.resolveButton}
            >
              Confirm Resolution
            </Button>
          </Dialog.Actions>
        </Dialog>

        {/* Reply Dialog */}
        <Dialog
          visible={replyDialogVisible}
          onDismiss={() => setReplyDialogVisible(false)}
        >
          <Dialog.Title>Reply to Dispute</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Message"
              value={replyMessage}
              onChangeText={setReplyMessage}
              mode="outlined"
              style={styles.replyInput}
              multiline
              numberOfLines={4}
              placeholder="Type your response here..."
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setReplyDialogVisible(false)}>Cancel</Button>
            <Button
              mode="contained"
              onPress={handleSendReply}
              style={styles.sendButton}
            >
              Send
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  searchBar: {
    margin: 16,
    elevation: 2,
  },
  segmentedButtons: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  scrollView: {
    flex: 1,
  },
  disputeCard: {
    margin: 16,
    marginTop: 0,
    marginBottom: 16,
    borderRadius: 8,
  },
  disputeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  disputeInfo: {
    flex: 1,
    marginRight: 12,
  },
  disputeReason: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  disputeParties: {
    color: '#666',
    fontSize: 14,
  },
  statusChip: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    marginBottom: 12,
  },
  disputeDetails: {
    marginBottom: 12,
  },
  disputeDetailRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  disputeDetailLabel: {
    color: '#666',
    width: 80,
  },
  disputeDetailValue: {
    flex: 1,
    fontWeight: 'bold',
  },
  disputeDescription: {
    color: '#333',
    marginBottom: 12,
  },
  disputeActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    marginLeft: 8,
  },
  resolveButton: {
    backgroundColor: '#4CAF50',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    color: '#999',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  clearSearchButton: {
    marginTop: 8,
  },
  detailsDialog: {
    maxHeight: '80%',
  },
  dialogScrollArea: {
    paddingHorizontal: 0,
  },
  disputeDetailsContainer: {
    padding: 16,
  },
  disputeDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  disputeDetailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 12,
  },
  detailsDivider: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  attachmentItem: {
    paddingVertical: 4,
  },
  messageCard: {
    marginBottom: 12,
    borderRadius: 8,
  },
  patientMessage: {
    backgroundColor: '#E3F2FD',
  },
  doctorMessage: {
    backgroundColor: '#F1F8E9',
  },
  adminMessage: {
    backgroundColor: '#FFF8E1',
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  messageSender: {
    fontWeight: 'bold',
  },
  messageTime: {
    fontSize: 12,
    color: '#666',
  },
  messageText: {
    color: '#333',
  },
  replyButton: {
    marginRight: 8,
  },
  resolveDialogText: {
    marginBottom: 16,
  },
  resolutionInput: {
    marginBottom: 16,
  },
  replyInput: {
    marginTop: 8,
  },
  sendButton: {
    backgroundColor: '#2196F3',
  },
});

export default DisputesScreen;