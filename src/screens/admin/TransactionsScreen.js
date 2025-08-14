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
  DataTable,
  Menu,
  IconButton,
  Appbar,
  Dialog,
  Portal,
  SegmentedButtons,
} from 'react-native-paper';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for transactions
const mockTransactions = [
  {
    id: 't1',
    patientId: 'p1',
    patientName: 'John Smith',
    patientEmail: 'john.smith@example.com',
    doctorId: 'd1',
    doctorName: 'Dr. Lisa Wong',
    doctorSpecialization: 'Dermatologist',
    amount: 75,
    date: '2023-08-20',
    time: '10:30 AM',
    status: 'completed',
    type: 'appointment',
    appointmentId: 'a1',
    paymentMethod: 'credit_card',
    transactionId: 'txn_123456789',
    refundable: true,
  },
  {
    id: 't2',
    patientId: 'p2',
    patientName: 'Emma Davis',
    patientEmail: 'emma.davis@example.com',
    doctorId: 'd2',
    doctorName: 'Dr. Robert Miller',
    doctorSpecialization: 'Cardiologist',
    amount: 100,
    date: '2023-08-19',
    time: '2:15 PM',
    status: 'completed',
    type: 'appointment',
    appointmentId: 'a2',
    paymentMethod: 'upi',
    transactionId: 'txn_234567890',
    refundable: true,
  },
  {
    id: 't3',
    patientId: 'p3',
    patientName: 'Michael Johnson',
    patientEmail: 'michael.johnson@example.com',
    doctorId: 'd3',
    doctorName: 'Dr. Sarah Johnson',
    doctorSpecialization: 'Cardiologist',
    amount: 50,
    date: '2023-08-19',
    time: '11:00 AM',
    status: 'refunded',
    type: 'appointment',
    appointmentId: 'a3',
    paymentMethod: 'wallet',
    transactionId: 'txn_345678901',
    refundable: false,
    refundDate: '2023-08-19',
    refundReason: 'Doctor unavailable',
  },
  {
    id: 't4',
    patientId: 'p4',
    patientName: 'Sophia Martinez',
    patientEmail: 'sophia.martinez@example.com',
    doctorId: 'd4',
    doctorName: 'Dr. James Wilson',
    doctorSpecialization: 'Orthopedic Surgeon',
    amount: 85,
    date: '2023-08-18',
    time: '9:45 AM',
    status: 'completed',
    type: 'appointment',
    appointmentId: 'a4',
    paymentMethod: 'net_banking',
    transactionId: 'txn_456789012',
    refundable: true,
  },
  {
    id: 't5',
    patientId: 'p5',
    patientName: 'William Brown',
    patientEmail: 'william.brown@example.com',
    doctorId: 'd5',
    doctorName: 'Dr. Emily Rodriguez',
    doctorSpecialization: 'Pediatrician',
    amount: 65,
    date: '2023-08-18',
    time: '3:30 PM',
    status: 'completed',
    type: 'appointment',
    appointmentId: 'a5',
    paymentMethod: 'credit_card',
    transactionId: 'txn_567890123',
    refundable: true,
  },
  {
    id: 't6',
    patientId: 'p6',
    patientName: 'Olivia Taylor',
    patientEmail: 'olivia.taylor@example.com',
    doctorId: 'd1',
    doctorName: 'Dr. Lisa Wong',
    doctorSpecialization: 'Dermatologist',
    amount: 75,
    date: '2023-08-17',
    time: '1:00 PM',
    status: 'failed',
    type: 'appointment',
    appointmentId: 'a6',
    paymentMethod: 'credit_card',
    transactionId: 'txn_678901234',
    refundable: false,
    failureReason: 'Payment gateway error',
  },
  {
    id: 't7',
    patientId: 'p7',
    patientName: 'David Wilson',
    patientEmail: 'david.wilson@example.com',
    doctorId: 'd2',
    doctorName: 'Dr. Michael Chen',
    doctorSpecialization: 'Neurologist',
    amount: 90,
    date: '2023-08-17',
    time: '10:15 AM',
    status: 'pending_refund',
    type: 'appointment',
    appointmentId: 'a7',
    paymentMethod: 'upi',
    transactionId: 'txn_789012345',
    refundable: false,
    refundRequestDate: '2023-08-17',
    refundReason: 'Appointment cancelled by doctor',
  },
];

const TransactionsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [sortMenuVisible, setSortMenuVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [detailsDialogVisible, setDetailsDialogVisible] = useState(false);
  const [confirmRefundDialogVisible, setConfirmRefundDialogVisible] = useState(false);
  const [page, setPage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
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
      setTransactions(mockTransactions);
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

  const handleViewTransactionDetails = (transactionId) => {
    const transaction = transactions.find(t => t.id === transactionId);
    if (transaction) {
      setSelectedTransaction(transaction);
      setDetailsDialogVisible(true);
    }
  };

  const handleInitiateRefund = (transactionId) => {
    const transaction = transactions.find(t => t.id === transactionId);
    if (transaction) {
      setSelectedTransaction(transaction);
      setConfirmRefundDialogVisible(true);
    }
  };

  const handleConfirmRefund = () => {
    // In a real app, we would call an API to process the refund
    // For now, we'll just update the transaction status
    const updatedTransactions = transactions.map(transaction => {
      if (transaction.id === selectedTransaction.id) {
        return {
          ...transaction,
          status: 'refunded',
          refundDate: new Date().toISOString().split('T')[0],
          refundable: false,
        };
      }
      return transaction;
    });
    
    setTransactions(updatedTransactions);
    setConfirmRefundDialogVisible(false);
    setDetailsDialogVisible(false);
  };

  const handleSortChange = (field) => {
    if (sortBy === field) {
      // Toggle sort order if the same field is selected
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new sort field and default to descending order
      setSortBy(field);
      setSortOrder('desc');
    }
    setSortMenuVisible(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return theme.colors.success || '#4CAF50';
      case 'refunded':
        return theme.colors.warning || '#FF9800';
      case 'pending_refund':
        return theme.colors.notification || '#2196F3';
      case 'failed':
        return theme.colors.error || '#F44336';
      default:
        return theme.colors.text;
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'credit_card':
        return 'credit-card';
      case 'upi':
        return 'qrcode';
      case 'net_banking':
        return 'bank';
      case 'wallet':
        return 'wallet';
      default:
        return 'cash';
    }
  };

  const getPaymentMethodName = (method) => {
    switch (method) {
      case 'credit_card':
        return 'Credit Card';
      case 'upi':
        return 'UPI';
      case 'net_banking':
        return 'Net Banking';
      case 'wallet':
        return 'Wallet';
      default:
        return 'Cash';
    }
  };

  const formatCurrency = (amount) => {
    return `$${amount.toLocaleString()}`;
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = 
      transaction.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.doctorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      transaction.transactionId.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'date':
        comparison = new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time);
        break;
      case 'amount':
        comparison = a.amount - b.amount;
        break;
      case 'patient':
        comparison = a.patientName.localeCompare(b.patientName);
        break;
      case 'doctor':
        comparison = a.doctorName.localeCompare(b.doctorName);
        break;
      default:
        comparison = new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time);
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const from = page * itemsPerPage;
  const to = Math.min((page + 1) * itemsPerPage, sortedTransactions.length);
  const paginatedTransactions = sortedTransactions.slice(from, to);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading transactions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Transactions" />
        <Appbar.Action icon="refresh" onPress={onRefresh} />
        <Menu
          visible={sortMenuVisible}
          onDismiss={() => setSortMenuVisible(false)}
          anchor={
            <Appbar.Action
              icon="sort"
              onPress={() => setSortMenuVisible(true)}
            />
          }
        >
          <Menu.Item
            title="Date"
            leadingIcon={sortBy === 'date' ? (sortOrder === 'asc' ? 'arrow-up' : 'arrow-down') : undefined}
            onPress={() => handleSortChange('date')}
          />
          <Menu.Item
            title="Amount"
            leadingIcon={sortBy === 'amount' ? (sortOrder === 'asc' ? 'arrow-up' : 'arrow-down') : undefined}
            onPress={() => handleSortChange('amount')}
          />
          <Menu.Item
            title="Patient Name"
            leadingIcon={sortBy === 'patient' ? (sortOrder === 'asc' ? 'arrow-up' : 'arrow-down') : undefined}
            onPress={() => handleSortChange('patient')}
          />
          <Menu.Item
            title="Doctor Name"
            leadingIcon={sortBy === 'doctor' ? (sortOrder === 'asc' ? 'arrow-up' : 'arrow-down') : undefined}
            onPress={() => handleSortChange('doctor')}
          />
        </Menu>
      </Appbar.Header>

      <Searchbar
        placeholder="Search by patient, doctor, transaction ID..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
      />

      <SegmentedButtons
        value={statusFilter}
        onValueChange={setStatusFilter}
        buttons={[
          { value: 'all', label: 'All' },
          { value: 'completed', label: 'Completed' },
          { value: 'refunded', label: 'Refunded' },
          { value: 'failed', label: 'Failed' },
        ]}
        style={styles.segmentedButtons}
      />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        style={styles.scrollView}
      >
        <Card style={styles.transactionsCard}>
          <DataTable>
            <DataTable.Header>
              <DataTable.Title>Date</DataTable.Title>
              <DataTable.Title>Patient</DataTable.Title>
              <DataTable.Title>Doctor</DataTable.Title>
              <DataTable.Title numeric>Amount</DataTable.Title>
              <DataTable.Title>Status</DataTable.Title>
              <DataTable.Title>Actions</DataTable.Title>
            </DataTable.Header>

            {paginatedTransactions.length > 0 ? (
              paginatedTransactions.map((transaction) => (
                <DataTable.Row key={transaction.id} style={styles.transactionRow}>
                  <DataTable.Cell>
                    <Text style={styles.dateText}>
                      {new Date(transaction.date).toLocaleDateString()}
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell>{transaction.patientName}</DataTable.Cell>
                  <DataTable.Cell>{transaction.doctorName}</DataTable.Cell>
                  <DataTable.Cell numeric>{formatCurrency(transaction.amount)}</DataTable.Cell>
                  <DataTable.Cell>
                    <Chip
                      style={[styles.statusChip, { backgroundColor: getStatusColor(transaction.status) + '20' }]}
                      textStyle={{ color: getStatusColor(transaction.status) }}
                    >
                      {transaction.status.replace('_', ' ')}
                    </Chip>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <View style={styles.actionButtons}>
                      <IconButton
                        icon="eye"
                        size={20}
                        onPress={() => handleViewTransactionDetails(transaction.id)}
                      />
                      {transaction.refundable && (
                        <IconButton
                          icon="cash-refund"
                          size={20}
                          onPress={() => handleInitiateRefund(transaction.id)}
                        />
                      )}
                    </View>
                  </DataTable.Cell>
                </DataTable.Row>
              ))
            ) : (
              <DataTable.Row>
                <DataTable.Cell style={styles.noDataCell}>
                  <Text style={styles.noDataText}>No transactions found</Text>
                </DataTable.Cell>
              </DataTable.Row>
            )}

            <DataTable.Pagination
              page={page}
              numberOfPages={Math.ceil(sortedTransactions.length / itemsPerPage)}
              onPageChange={setPage}
              label={`${from + 1}-${to} of ${sortedTransactions.length}`}
              showFastPaginationControls
              numberOfItemsPerPageList={[5, 10, 20]}
              numberOfItemsPerPage={itemsPerPage}
              onItemsPerPageChange={setItemsPerPage}
              selectPageDropdownLabel={'Rows per page'}
            />
          </DataTable>
        </Card>
      </ScrollView>

      <Portal>
        {/* Transaction Details Dialog */}
        <Dialog
          visible={detailsDialogVisible}
          onDismiss={() => setDetailsDialogVisible(false)}
          style={styles.detailsDialog}
        >
          <Dialog.Title>Transaction Details</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScrollArea}>
            <ScrollView>
              {selectedTransaction && (
                <View style={styles.transactionDetailsContainer}>
                  <View style={styles.transactionHeader}>
                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionId}>
                        Transaction ID: {selectedTransaction.transactionId}
                      </Text>
                      <Chip
                        style={[styles.statusChip, { backgroundColor: getStatusColor(selectedTransaction.status) + '20' }]}
                        textStyle={{ color: getStatusColor(selectedTransaction.status) }}
                      >
                        {selectedTransaction.status.replace('_', ' ')}
                      </Chip>
                    </View>
                  </View>

                  <Divider style={styles.detailsDivider} />

                  <Text style={styles.sectionTitle}>Payment Information</Text>
                  <List.Item
                    title="Amount"
                    description={formatCurrency(selectedTransaction.amount)}
                    left={props => <List.Icon {...props} icon="cash" />}
                  />
                  <List.Item
                    title="Payment Method"
                    description={getPaymentMethodName(selectedTransaction.paymentMethod)}
                    left={props => <List.Icon {...props} icon={getPaymentMethodIcon(selectedTransaction.paymentMethod)} />}
                  />
                  <List.Item
                    title="Date & Time"
                    description={`${new Date(selectedTransaction.date).toLocaleDateString()} at ${selectedTransaction.time}`}
                    left={props => <List.Icon {...props} icon="calendar-clock" />}
                  />

                  <Text style={styles.sectionTitle}>Appointment Details</Text>
                  <List.Item
                    title="Appointment ID"
                    description={selectedTransaction.appointmentId}
                    left={props => <List.Icon {...props} icon="calendar-check" />}
                  />
                  <List.Item
                    title="Type"
                    description={selectedTransaction.type.charAt(0).toUpperCase() + selectedTransaction.type.slice(1)}
                    left={props => <List.Icon {...props} icon="tag" />}
                  />

                  <Text style={styles.sectionTitle}>Patient Information</Text>
                  <List.Item
                    title="Name"
                    description={selectedTransaction.patientName}
                    left={props => <List.Icon {...props} icon="account" />}
                  />
                  <List.Item
                    title="Email"
                    description={selectedTransaction.patientEmail}
                    left={props => <List.Icon {...props} icon="email" />}
                  />

                  <Text style={styles.sectionTitle}>Doctor Information</Text>
                  <List.Item
                    title="Name"
                    description={selectedTransaction.doctorName}
                    left={props => <List.Icon {...props} icon="doctor" />}
                  />
                  <List.Item
                    title="Specialization"
                    description={selectedTransaction.doctorSpecialization}
                    left={props => <List.Icon {...props} icon="medical-bag" />}
                  />

                  {selectedTransaction.status === 'refunded' && (
                    <>
                      <Text style={styles.sectionTitle}>Refund Information</Text>
                      <List.Item
                        title="Refund Date"
                        description={new Date(selectedTransaction.refundDate).toLocaleDateString()}
                        left={props => <List.Icon {...props} icon="calendar" />}
                      />
                      {selectedTransaction.refundReason && (
                        <List.Item
                          title="Refund Reason"
                          description={selectedTransaction.refundReason}
                          left={props => <List.Icon {...props} icon="information" />}
                        />
                      )}
                    </>
                  )}

                  {selectedTransaction.status === 'pending_refund' && (
                    <>
                      <Text style={styles.sectionTitle}>Refund Request</Text>
                      <List.Item
                        title="Request Date"
                        description={new Date(selectedTransaction.refundRequestDate).toLocaleDateString()}
                        left={props => <List.Icon {...props} icon="calendar" />}
                      />
                      {selectedTransaction.refundReason && (
                        <List.Item
                          title="Reason"
                          description={selectedTransaction.refundReason}
                          left={props => <List.Icon {...props} icon="information" />}
                        />
                      )}
                    </>
                  )}

                  {selectedTransaction.status === 'failed' && selectedTransaction.failureReason && (
                    <>
                      <Text style={styles.sectionTitle}>Failure Information</Text>
                      <List.Item
                        title="Failure Reason"
                        description={selectedTransaction.failureReason}
                        left={props => <List.Icon {...props} icon="alert-circle" />}
                      />
                    </>
                  )}
                </View>
              )}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setDetailsDialogVisible(false)}>Close</Button>
            {selectedTransaction && selectedTransaction.refundable && (
              <Button
                mode="contained"
                onPress={() => {
                  setDetailsDialogVisible(false);
                  handleInitiateRefund(selectedTransaction.id);
                }}
                style={styles.refundButton}
              >
                Process Refund
              </Button>
            )}
          </Dialog.Actions>
        </Dialog>

        {/* Confirm Refund Dialog */}
        <Dialog
          visible={confirmRefundDialogVisible}
          onDismiss={() => setConfirmRefundDialogVisible(false)}
        >
          <Dialog.Title>Confirm Refund</Dialog.Title>
          <Dialog.Content>
            {selectedTransaction && (
              <>
                <Paragraph>
                  Are you sure you want to process a refund for this transaction?
                </Paragraph>
                <Paragraph style={styles.refundDetails}>
                  Patient: {selectedTransaction.patientName}
                </Paragraph>
                <Paragraph style={styles.refundDetails}>
                  Doctor: {selectedTransaction.doctorName}
                </Paragraph>
                <Paragraph style={styles.refundDetails}>
                  Amount: {formatCurrency(selectedTransaction.amount)}
                </Paragraph>
                <Paragraph style={styles.refundDetails}>
                  Transaction ID: {selectedTransaction.transactionId}
                </Paragraph>
              </>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirmRefundDialogVisible(false)}>Cancel</Button>
            <Button
              mode="contained"
              onPress={handleConfirmRefund}
              style={styles.refundButton}
            >
              Process Refund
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
  transactionsCard: {
    margin: 16,
    marginTop: 0,
    marginBottom: 16,
    borderRadius: 8,
  },
  transactionRow: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dateText: {
    fontSize: 12,
  },
  statusChip: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noDataCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  noDataText: {
    color: '#999',
    fontStyle: 'italic',
  },
  detailsDialog: {
    maxHeight: '80%',
  },
  dialogScrollArea: {
    paddingHorizontal: 0,
  },
  transactionDetailsContainer: {
    padding: 16,
  },
  transactionHeader: {
    marginBottom: 16,
  },
  transactionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionId: {
    fontWeight: 'bold',
    fontSize: 14,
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
  refundButton: {
    backgroundColor: '#FF9800',
  },
  refundDetails: {
    marginTop: 8,
  },
});

export default TransactionsScreen;