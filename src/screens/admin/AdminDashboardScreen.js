import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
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
} from 'react-native-paper';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for analytics
const mockAnalytics = {
  totalUsers: 1245,
  totalDoctors: 328,
  totalPatients: 917,
  pendingDoctorApprovals: 15,
  totalAppointments: 3567,
  completedAppointments: 2890,
  cancelledAppointments: 245,
  totalRevenue: 125750,
  monthlyRevenue: 18500,
  weeklyRevenue: 4250,
  userGrowth: [
    { month: 'Jan', patients: 720, doctors: 280 },
    { month: 'Feb', patients: 750, doctors: 290 },
    { month: 'Mar', patients: 780, doctors: 295 },
    { month: 'Apr', patients: 820, doctors: 300 },
    { month: 'May', patients: 850, doctors: 310 },
    { month: 'Jun', patients: 880, doctors: 315 },
    { month: 'Jul', patients: 900, doctors: 320 },
    { month: 'Aug', patients: 917, doctors: 328 },
  ],
  revenueData: [
    { month: 'Jan', amount: 12500 },
    { month: 'Feb', amount: 13200 },
    { month: 'Mar', amount: 14500 },
    { month: 'Apr', amount: 15800 },
    { month: 'May', amount: 16400 },
    { month: 'Jun', amount: 17200 },
    { month: 'Jul', amount: 18100 },
    { month: 'Aug', amount: 18500 },
  ],
};

// Mock data for pending doctor approvals
const mockPendingDoctors = [
  {
    id: 'd1',
    name: 'Dr. Sarah Johnson',
    specialization: 'Cardiologist',
    experience: 8,
    qualification: 'MD, DM Cardiology',
    registrationNumber: 'MED-2023-45678',
    email: 'sarah.johnson@example.com',
    phone: '+1 234-567-8901',
    image: 'https://randomuser.me/api/portraits/women/22.jpg',
    submittedDate: '2023-08-15',
  },
  {
    id: 'd2',
    name: 'Dr. Michael Chen',
    specialization: 'Neurologist',
    experience: 12,
    qualification: 'MD, DM Neurology',
    registrationNumber: 'MED-2023-56789',
    email: 'michael.chen@example.com',
    phone: '+1 345-678-9012',
    image: 'https://randomuser.me/api/portraits/men/23.jpg',
    submittedDate: '2023-08-16',
  },
  {
    id: 'd3',
    name: 'Dr. Emily Rodriguez',
    specialization: 'Pediatrician',
    experience: 6,
    qualification: 'MD, DCH',
    registrationNumber: 'MED-2023-67890',
    email: 'emily.rodriguez@example.com',
    phone: '+1 456-789-0123',
    image: 'https://randomuser.me/api/portraits/women/24.jpg',
    submittedDate: '2023-08-17',
  },
];

// Mock data for recent transactions
const mockRecentTransactions = [
  {
    id: 't1',
    patientName: 'John Smith',
    doctorName: 'Dr. Lisa Wong',
    amount: 75,
    date: '2023-08-20',
    status: 'completed',
    type: 'appointment',
  },
  {
    id: 't2',
    patientName: 'Emma Davis',
    doctorName: 'Dr. Robert Miller',
    amount: 100,
    date: '2023-08-19',
    status: 'completed',
    type: 'appointment',
  },
  {
    id: 't3',
    patientName: 'Michael Johnson',
    doctorName: 'Dr. Sarah Johnson',
    amount: 50,
    date: '2023-08-19',
    status: 'refunded',
    type: 'appointment',
  },
  {
    id: 't4',
    patientName: 'Sophia Martinez',
    doctorName: 'Dr. James Wilson',
    amount: 85,
    date: '2023-08-18',
    status: 'completed',
    type: 'appointment',
  },
  {
    id: 't5',
    patientName: 'William Brown',
    doctorName: 'Dr. Emily Rodriguez',
    amount: 65,
    date: '2023-08-18',
    status: 'completed',
    type: 'appointment',
  },
];

// Mock data for recent disputes
const mockRecentDisputes = [
  {
    id: 'disp1',
    patientName: 'David Wilson',
    doctorName: 'Dr. Michael Chen',
    reason: 'Appointment cancelled but not refunded',
    date: '2023-08-17',
    status: 'pending',
    amount: 90,
  },
  {
    id: 'disp2',
    patientName: 'Olivia Taylor',
    doctorName: 'Dr. Lisa Wong',
    reason: 'Doctor unavailable during scheduled time',
    date: '2023-08-16',
    status: 'resolved',
    amount: 75,
  },
];

const AdminDashboardScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [recentDisputes, setRecentDisputes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeRange, setTimeRange] = useState('weekly');
  const [menuVisible, setMenuVisible] = useState(false);
  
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
      setAnalytics(mockAnalytics);
      setPendingDoctors(mockPendingDoctors);
      setRecentTransactions(mockRecentTransactions);
      setRecentDisputes(mockRecentDisputes);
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

  const handleApproveDoctorPress = (doctorId) => {
    // In a real app, we would call an API to approve the doctor
    // For now, we'll just remove the doctor from the pending list
    setPendingDoctors(pendingDoctors.filter(doctor => doctor.id !== doctorId));
  };

  const handleRejectDoctorPress = (doctorId) => {
    // In a real app, we would call an API to reject the doctor
    // For now, we'll just remove the doctor from the pending list
    setPendingDoctors(pendingDoctors.filter(doctor => doctor.id !== doctorId));
  };

  const handleViewDoctorDetails = (doctorId) => {
    // Navigate to doctor details screen
    // navigation.navigate('DoctorDetails', { doctorId });
    console.log('View doctor details:', doctorId);
  };

  const handleViewTransactionDetails = (transactionId) => {
    // Navigate to transaction details screen
    // navigation.navigate('TransactionDetails', { transactionId });
    console.log('View transaction details:', transactionId);
  };

  const handleViewDisputeDetails = (disputeId) => {
    // Navigate to dispute details screen
    // navigation.navigate('DisputeDetails', { disputeId });
    console.log('View dispute details:', disputeId);
  };

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    setMenuVisible(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return theme.colors.success || '#4CAF50';
      case 'refunded':
        return theme.colors.warning || '#FF9800';
      case 'pending':
        return theme.colors.notification || '#2196F3';
      case 'resolved':
        return theme.colors.success || '#4CAF50';
      default:
        return theme.colors.text;
    }
  };

  const formatCurrency = (amount) => {
    return `$${amount.toLocaleString()}`;
  };

  const getRevenueByTimeRange = () => {
    switch (timeRange) {
      case 'weekly':
        return formatCurrency(analytics?.weeklyRevenue || 0);
      case 'monthly':
        return formatCurrency(analytics?.monthlyRevenue || 0);
      case 'yearly':
        return formatCurrency(analytics?.totalRevenue || 0);
      default:
        return formatCurrency(analytics?.weeklyRevenue || 0);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading dashboard data...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View>
          <Title style={styles.headerTitle}>Admin Dashboard</Title>
          <Text style={styles.headerSubtitle}>Welcome back, {user?.name || 'Admin'}</Text>
        </View>
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <Button
              mode="outlined"
              onPress={() => setMenuVisible(true)}
              icon="calendar"
              style={styles.timeRangeButton}
            >
              {timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}
            </Button>
          }
        >
          <Menu.Item onPress={() => handleTimeRangeChange('weekly')} title="Weekly" />
          <Menu.Item onPress={() => handleTimeRangeChange('monthly')} title="Monthly" />
          <Menu.Item onPress={() => handleTimeRangeChange('yearly')} title="Yearly" />
        </Menu>
      </View>

      <Searchbar
        placeholder="Search doctors, patients, transactions..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
      />

      {/* Analytics Overview */}
      <View style={styles.analyticsContainer}>
        <Card style={styles.revenueCard}>
          <Card.Content>
            <Text style={styles.cardLabel}>Revenue ({timeRange})</Text>
            <Title style={styles.revenueAmount}>{getRevenueByTimeRange()}</Title>
          </Card.Content>
        </Card>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Card.Content>
              <View style={styles.statIconContainer}>
                <MaterialCommunityIcons name="account-group" size={24} color={theme.colors.primary} />
              </View>
              <Text style={styles.statLabel}>Total Users</Text>
              <Title style={styles.statValue}>{analytics.totalUsers}</Title>
              <View style={styles.statBreakdown}>
                <Text style={styles.statBreakdownText}>
                  <MaterialCommunityIcons name="doctor" size={14} color={theme.colors.primary} /> {analytics.totalDoctors}
                </Text>
                <Text style={styles.statBreakdownText}>
                  <MaterialCommunityIcons name="account" size={14} color={theme.colors.accent} /> {analytics.totalPatients}
                </Text>
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content>
              <View style={styles.statIconContainer}>
                <MaterialCommunityIcons name="calendar-check" size={24} color={theme.colors.primary} />
              </View>
              <Text style={styles.statLabel}>Appointments</Text>
              <Title style={styles.statValue}>{analytics.totalAppointments}</Title>
              <View style={styles.statBreakdown}>
                <Text style={styles.statBreakdownText}>
                  <Ionicons name="checkmark-circle" size={14} color="#4CAF50" /> {analytics.completedAppointments}
                </Text>
                <Text style={styles.statBreakdownText}>
                  <Ionicons name="close-circle" size={14} color="#F44336" /> {analytics.cancelledAppointments}
                </Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Card.Content>
              <View style={styles.statIconContainer}>
                <MaterialCommunityIcons name="doctor" size={24} color={theme.colors.primary} />
              </View>
              <Text style={styles.statLabel}>Pending Approvals</Text>
              <Title style={styles.statValue}>{analytics.pendingDoctorApprovals}</Title>
              <Button
                mode="text"
                compact
                onPress={() => navigation.navigate('DoctorApprovals')}
                style={styles.viewAllButton}
              >
                View All
              </Button>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content>
              <View style={styles.statIconContainer}>
                <MaterialCommunityIcons name="alert-circle" size={24} color={theme.colors.primary} />
              </View>
              <Text style={styles.statLabel}>Active Disputes</Text>
              <Title style={styles.statValue}>{recentDisputes.filter(d => d.status === 'pending').length}</Title>
              <Button
                mode="text"
                compact
                onPress={() => navigation.navigate('Disputes')}
                style={styles.viewAllButton}
              >
                View All
              </Button>
            </Card.Content>
          </Card>
        </View>
      </View>

      {/* Pending Doctor Approvals */}
      <Card style={styles.sectionCard}>
        <Card.Title
          title="Pending Doctor Approvals"
          right={(props) => (
            <Button
              mode="text"
              onPress={() => navigation.navigate('DoctorApprovals')}
              style={{ marginRight: 8 }}
            >
              View All
            </Button>
          )}
        />
        <Card.Content>
          {pendingDoctors.length > 0 ? (
            pendingDoctors.slice(0, 3).map((doctor) => (
              <TouchableOpacity
                key={doctor.id}
                style={styles.doctorItem}
                onPress={() => handleViewDoctorDetails(doctor.id)}
              >
                <Avatar.Image source={{ uri: doctor.image }} size={50} />
                <View style={styles.doctorInfo}>
                  <Text style={styles.doctorName}>{doctor.name}</Text>
                  <Text style={styles.doctorSpecialization}>{doctor.specialization} • {doctor.experience} yrs exp</Text>
                  <Text style={styles.doctorSubmittedDate}>Submitted on {new Date(doctor.submittedDate).toLocaleDateString()}</Text>
                </View>
                <View style={styles.doctorActions}>
                  <Button
                    mode="contained"
                    compact
                    onPress={() => handleApproveDoctorPress(doctor.id)}
                    style={styles.approveButton}
                    labelStyle={styles.actionButtonLabel}
                  >
                    Approve
                  </Button>
                  <Button
                    mode="outlined"
                    compact
                    onPress={() => handleRejectDoctorPress(doctor.id)}
                    style={styles.rejectButton}
                    labelStyle={styles.actionButtonLabel}
                  >
                    Reject
                  </Button>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No pending doctor approvals</Text>
          )}
        </Card.Content>
      </Card>

      {/* Recent Transactions */}
      <Card style={styles.sectionCard}>
        <Card.Title
          title="Recent Transactions"
          right={(props) => (
            <Button
              mode="text"
              onPress={() => navigation.navigate('Transactions')}
              style={{ marginRight: 8 }}
            >
              View All
            </Button>
          )}
        />
        <Card.Content>
          <DataTable>
            <DataTable.Header>
              <DataTable.Title>Patient</DataTable.Title>
              <DataTable.Title>Doctor</DataTable.Title>
              <DataTable.Title numeric>Amount</DataTable.Title>
              <DataTable.Title>Status</DataTable.Title>
            </DataTable.Header>

            {recentTransactions.slice(0, 5).map((transaction) => (
              <DataTable.Row
                key={transaction.id}
                onPress={() => handleViewTransactionDetails(transaction.id)}
                style={styles.transactionRow}
              >
                <DataTable.Cell>{transaction.patientName}</DataTable.Cell>
                <DataTable.Cell>{transaction.doctorName}</DataTable.Cell>
                <DataTable.Cell numeric>${transaction.amount}</DataTable.Cell>
                <DataTable.Cell>
                  <Chip
                    style={[styles.statusChip, { backgroundColor: getStatusColor(transaction.status) + '20' }]}
                    textStyle={{ color: getStatusColor(transaction.status) }}
                  >
                    {transaction.status}
                  </Chip>
                </DataTable.Cell>
              </DataTable.Row>
            ))}
          </DataTable>
        </Card.Content>
      </Card>

      {/* Recent Disputes */}
      <Card style={styles.sectionCard}>
        <Card.Title
          title="Recent Disputes"
          right={(props) => (
            <Button
              mode="text"
              onPress={() => navigation.navigate('Disputes')}
              style={{ marginRight: 8 }}
            >
              View All
            </Button>
          )}
        />
        <Card.Content>
          {recentDisputes.length > 0 ? (
            recentDisputes.map((dispute) => (
              <TouchableOpacity
                key={dispute.id}
                style={styles.disputeItem}
                onPress={() => handleViewDisputeDetails(dispute.id)}
              >
                <View style={styles.disputeHeader}>
                  <View style={styles.disputeInfo}>
                    <Text style={styles.disputeParties}>
                      {dispute.patientName} vs {dispute.doctorName}
                    </Text>
                    <Text style={styles.disputeDate}>
                      {new Date(dispute.date).toLocaleDateString()}
                    </Text>
                  </View>
                  <Chip
                    style={[styles.statusChip, { backgroundColor: getStatusColor(dispute.status) + '20' }]}
                    textStyle={{ color: getStatusColor(dispute.status) }}
                  >
                    {dispute.status}
                  </Chip>
                </View>
                <Text style={styles.disputeReason}>{dispute.reason}</Text>
                <Text style={styles.disputeAmount}>Amount: ${dispute.amount}</Text>
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No recent disputes</Text>
          )}
        </Card.Content>
      </Card>

      {/* Quick Actions */}
      <Card style={styles.sectionCard}>
        <Card.Title title="Quick Actions" />
        <Card.Content>
          <View style={styles.quickActionsContainer}>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => navigation.navigate('DoctorApprovals')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#E3F2FD' }]}>
                <MaterialCommunityIcons name="doctor" size={24} color="#2196F3" />
              </View>
              <Text style={styles.quickActionText}>Doctor Approvals</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => navigation.navigate('ManageUsers')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#E8F5E9' }]}>
                <MaterialCommunityIcons name="account-group" size={24} color="#4CAF50" />
              </View>
              <Text style={styles.quickActionText}>Manage Users</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => navigation.navigate('Transactions')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#FFF3E0' }]}>
                <MaterialCommunityIcons name="cash-multiple" size={24} color="#FF9800" />
              </View>
              <Text style={styles.quickActionText}>Transactions</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => navigation.navigate('Disputes')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#FFEBEE' }]}>
                <MaterialCommunityIcons name="alert-circle" size={24} color="#F44336" />
              </View>
              <Text style={styles.quickActionText}>Disputes</Text>
            </TouchableOpacity>
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: '#666',
  },
  timeRangeButton: {
    height: 40,
  },
  searchBar: {
    margin: 16,
    marginTop: 8,
    marginBottom: 16,
    elevation: 2,
  },
  analyticsContainer: {
    padding: 16,
    paddingTop: 0,
  },
  revenueCard: {
    marginBottom: 16,
    borderRadius: 8,
  },
  cardLabel: {
    color: '#666',
    marginBottom: 4,
  },
  revenueAmount: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    marginRight: 8,
    borderRadius: 8,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 8,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  statBreakdownText: {
    fontSize: 12,
    color: '#666',
  },
  viewAllButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
    padding: 0,
  },
  sectionCard: {
    margin: 16,
    marginTop: 0,
    borderRadius: 8,
  },
  doctorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  doctorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  doctorName: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  doctorSpecialization: {
    color: '#666',
    fontSize: 14,
    marginTop: 2,
  },
  doctorSubmittedDate: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
  },
  doctorActions: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: 8,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    borderColor: '#F44336',
  },
  actionButtonLabel: {
    fontSize: 12,
  },
  transactionRow: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  statusChip: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disputeItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  disputeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  disputeInfo: {
    flex: 1,
  },
  disputeParties: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  disputeDate: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
  },
  disputeReason: {
    color: '#333',
    marginBottom: 4,
  },
  disputeAmount: {
    color: '#666',
    fontSize: 14,
  },
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 16,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  quickActionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionText: {
    textAlign: 'center',
    fontWeight: 'bold',
  },
});

export default AdminDashboardScreen;