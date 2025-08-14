import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Appbar,
  Surface,
  Divider,
  IconButton,
  Menu,
  Badge,
  ActivityIndicator,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const NotificationsScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  
  // Mock notification data
  const mockNotifications = [
    {
      id: '1',
      type: 'appointment',
      title: 'Appointment Reminder',
      message: 'Your appointment with Dr. John Smith is scheduled for tomorrow at 10:00 AM.',
      time: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      read: false,
      data: {
        appointmentId: '123',
        doctorId: '456',
        doctorName: 'Dr. John Smith',
        doctorSpecialty: 'Cardiologist',
        appointmentTime: new Date(Date.now() + 1000 * 60 * 60 * 24), // Tomorrow
      },
    },
    {
      id: '2',
      type: 'message',
      title: 'New Message',
      message: 'Dr. Sarah Johnson sent you a message regarding your recent test results.',
      time: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      read: true,
      data: {
        chatId: '789',
        doctorId: '101',
        doctorName: 'Dr. Sarah Johnson',
      },
    },
    {
      id: '3',
      type: 'prescription',
      title: 'New Prescription',
      message: 'Dr. Michael Brown has issued a new prescription for you.',
      time: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
      read: false,
      data: {
        prescriptionId: '112',
        doctorId: '131',
        doctorName: 'Dr. Michael Brown',
      },
    },
    {
      id: '4',
      type: 'payment',
      title: 'Payment Successful',
      message: 'Your payment of $50.00 for the appointment with Dr. Emily Wilson was successful.',
      time: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      read: true,
      data: {
        paymentId: '145',
        appointmentId: '156',
        amount: 50.00,
        doctorName: 'Dr. Emily Wilson',
      },
    },
    {
      id: '5',
      type: 'appointment',
      title: 'Appointment Rescheduled',
      message: 'Your appointment with Dr. David Lee has been rescheduled to Friday, 3:00 PM.',
      time: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
      read: true,
      data: {
        appointmentId: '167',
        doctorId: '178',
        doctorName: 'Dr. David Lee',
        doctorSpecialty: 'Dermatologist',
        appointmentTime: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3), // 3 days from now
      },
    },
    {
      id: '6',
      type: 'system',
      title: 'Profile Update Required',
      message: 'Please update your medical history information to ensure you receive the best care.',
      time: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
      read: false,
      data: {
        profileSection: 'medicalHistory',
      },
    },
    {
      id: '7',
      type: 'review',
      title: 'Leave a Review',
      message: 'How was your experience with Dr. John Smith? Please leave a review to help others.',
      time: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4), // 4 days ago
      read: true,
      data: {
        doctorId: '456',
        doctorName: 'Dr. John Smith',
        appointmentId: '189',
      },
    },
  ];

  useEffect(() => {
    // Simulate loading notifications from API
    const loadNotifications = async () => {
      setLoading(true);
      
      // Simulate API delay
      setTimeout(() => {
        setNotifications(mockNotifications);
        setLoading(false);
      }, 1000);
    };
    
    loadNotifications();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    
    // Simulate refreshing data
    setTimeout(() => {
      setNotifications(mockNotifications);
      setRefreshing(false);
    }, 1000);
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(notification => {
      if (notification.id === id) {
        return { ...notification, read: true };
      }
      return notification;
    }));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notification => {
      return { ...notification, read: true };
    }));
    setMenuVisible(false);
  };

  const deleteNotification = (id) => {
    setNotifications(notifications.filter(notification => notification.id !== id));
  };

  const deleteAllNotifications = () => {
    setNotifications([]);
    setMenuVisible(false);
  };

  const handleNotificationPress = (notification) => {
    // Mark as read when pressed
    markAsRead(notification.id);
    
    // Navigate based on notification type
    switch (notification.type) {
      case 'appointment':
        navigation.navigate('AppointmentDetails', { appointmentId: notification.data.appointmentId });
        break;
      case 'message':
        navigation.navigate('Chat', { chatId: notification.data.chatId, doctorId: notification.data.doctorId });
        break;
      case 'prescription':
        navigation.navigate('PrescriptionDetails', { prescriptionId: notification.data.prescriptionId });
        break;
      case 'payment':
        navigation.navigate('PaymentDetails', { paymentId: notification.data.paymentId });
        break;
      case 'review':
        navigation.navigate('WriteReview', { doctorId: notification.data.doctorId, appointmentId: notification.data.appointmentId });
        break;
      case 'system':
        if (notification.data.profileSection) {
          navigation.navigate('Profile', { section: notification.data.profileSection });
        }
        break;
      default:
        // Default action for unknown notification types
        console.log('Unknown notification type:', notification.type);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'appointment':
        return { name: 'calendar', color: '#2196F3', backgroundColor: '#E3F2FD' };
      case 'message':
        return { name: 'chatbubbles', color: '#4CAF50', backgroundColor: '#E8F5E9' };
      case 'prescription':
        return { name: 'document-text', color: '#FF9800', backgroundColor: '#FFF3E0' };
      case 'payment':
        return { name: 'card', color: '#9C27B0', backgroundColor: '#F3E5F5' };
      case 'review':
        return { name: 'star', color: '#FFC107', backgroundColor: '#FFF8E1' };
      case 'system':
        return { name: 'information-circle', color: '#F44336', backgroundColor: '#FFEBEE' };
      default:
        return { name: 'notifications', color: '#757575', backgroundColor: '#F5F5F5' };
    }
  };

  const formatNotificationTime = (time) => {
    const now = new Date();
    const diffMs = now - time;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffSec < 60) {
      return 'Just now';
    } else if (diffMin < 60) {
      return `${diffMin} ${diffMin === 1 ? 'minute' : 'minutes'} ago`;
    } else if (diffHour < 24) {
      return `${diffHour} ${diffHour === 1 ? 'hour' : 'hours'} ago`;
    } else if (diffDay < 7) {
      return `${diffDay} ${diffDay === 1 ? 'day' : 'days'} ago`;
    } else {
      return time.toLocaleDateString();
    }
  };

  const renderNotificationItem = ({ item }) => {
    const icon = getNotificationIcon(item.type);
    
    return (
      <TouchableOpacity
        style={[styles.notificationItem, item.read ? styles.readNotification : styles.unreadNotification]}
        onPress={() => handleNotificationPress(item)}
      >
        <Surface style={styles.notificationCard}>
          <View style={styles.notificationContent}>
            <View style={[styles.iconContainer, { backgroundColor: icon.backgroundColor }]}>
              <Ionicons name={icon.name} size={24} color={icon.color} />
            </View>
            
            <View style={styles.textContainer}>
              <View style={styles.notificationHeader}>
                <Text style={styles.notificationTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                {!item.read && <Badge size={8} style={styles.unreadBadge} />}
              </View>
              
              <Text style={styles.notificationMessage} numberOfLines={2}>
                {item.message}
              </Text>
              
              <Text style={styles.notificationTime}>
                {formatNotificationTime(item.time)}
              </Text>
            </View>
            
            <IconButton
              icon="close"
              size={16}
              color="#9E9E9E"
              onPress={() => deleteNotification(item.id)}
              style={styles.deleteButton}
            />
          </View>
        </Surface>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="notifications-off-outline" size={64} color="#BDBDBD" />
      <Text style={styles.emptyText}>No Notifications</Text>
      <Text style={styles.emptySubtext}>
        You don't have any notifications at the moment.
      </Text>
    </View>
  );

  const unreadCount = notifications.filter(notification => !notification.read).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Appbar.Header>
          <Appbar.BackAction onPress={() => navigation.goBack()} />
          <Appbar.Content title="Notifications" />
          
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <Appbar.Action
                icon="dots-vertical"
                onPress={() => setMenuVisible(true)}
              />
            }
          >
            <Menu.Item
              onPress={markAllAsRead}
              title="Mark all as read"
              disabled={unreadCount === 0}
            />
            <Menu.Item
              onPress={deleteAllNotifications}
              title="Delete all notifications"
              disabled={notifications.length === 0}
            />
          </Menu>
        </Appbar.Header>
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading notifications...</Text>
          </View>
        ) : (
          <FlatList
            data={notifications}
            renderItem={renderNotificationItem}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.notificationsList}
            ListEmptyComponent={renderEmptyState}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
              />
            }
            ItemSeparatorComponent={() => <Divider style={styles.divider} />}
          />
        )}
      </View>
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
  notificationsList: {
    flexGrow: 1,
  },
  notificationItem: {
    padding: 8,
  },
  unreadNotification: {
    backgroundColor: 'rgba(33, 150, 243, 0.05)',
  },
  readNotification: {
    backgroundColor: 'transparent',
  },
  notificationCard: {
    elevation: 1,
    borderRadius: 8,
  },
  notificationContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  unreadBadge: {
    backgroundColor: '#2196F3',
    marginLeft: 8,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#616161',
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: '#9E9E9E',
  },
  deleteButton: {
    margin: 0,
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    marginTop: 8,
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
});

export default NotificationsScreen;