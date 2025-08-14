import React, { createContext, useState, useEffect, useContext } from 'react';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { AuthContext } from './AuthContext';
import supabase from '../utils/supabase';
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead, subscribeToNotifications } from '../services/supabaseService';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Create context
export const NotificationContext = createContext({
  expoPushToken: null,
  notification: null,
  unreadCount: 0,
  notifications: [],
  sendPushNotification: async () => {},
  markAsRead: () => {},
  markAllAsRead: () => {},
  deleteNotification: () => {},
  refreshNotifications: () => {},
  loading: false,
  error: null,
});

// Provider component
export const NotificationProvider = ({ children }) => {
  const [expoPushToken, setExpoPushToken] = useState('');
  const [notification, setNotification] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const { state: authState } = useContext(AuthContext);

  // Register for push notifications and fetch notifications from Supabase
  useEffect(() => {
    registerForPushNotificationsAsync().then(token => setExpoPushToken(token));

    // Set up notification listeners
    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
      // Add to notifications list
      const newNotification = {
        id: Date.now().toString(),
        title: notification.request.content.title,
        body: notification.request.content.body,
        data: notification.request.content.data,
        read: false,
        createdAt: new Date(),
      };
      setNotifications(prevNotifications => [newNotification, ...prevNotifications]);
      setUnreadCount(prevCount => prevCount + 1);
    });

    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      // Handle notification response (e.g., when user taps on notification)
      console.log(response);
    });

    // Fetch notifications from Supabase if user is authenticated
    if (authState.isAuthenticated && authState.user) {
      fetchNotifications();
      
      // Subscribe to real-time notifications
      const notificationSubscription = subscribeToNotifications(
        authState.user.id,
        (payload) => {
          console.log('New notification:', payload);
          fetchNotifications(); // Refresh notifications when a new one arrives
        }
      );
      
      setSubscription(notificationSubscription);
    }

    return () => {
      Notifications.removeNotificationSubscription(notificationListener);
      Notifications.removeNotificationSubscription(responseListener);
      
      // Unsubscribe from real-time notifications
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [authState.isAuthenticated, authState.user]);

  // Fetch notifications from Supabase
  const fetchNotifications = async () => {
    if (!authState.user) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await getNotifications(authState.user.id);
      
      if (error) throw error;
      
      if (data) {
        // Format notifications
        const formattedNotifications = data.map(notification => ({
          id: notification.id,
          title: notification.title,
          body: notification.message,
          data: { type: notification.type, relatedId: notification.related_id },
          read: notification.read,
          createdAt: new Date(notification.created_at),
        }));
        
        setNotifications(formattedNotifications);
        setUnreadCount(formattedNotifications.filter(n => !n.read).length);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  // Refresh notifications
  const refreshNotifications = () => {
    fetchNotifications();
  };

  // Send a push notification
  const sendPushNotification = async (title, body, data = {}) => {
    // In a real app, this would send to a server which would then send to the user's device
    // For demo purposes, we'll just show a local notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
      },
      trigger: null, // null means show immediately
    });
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      const { error } = await markNotificationAsRead(notificationId);
      
      if (error) throw error;
      
      setNotifications(prevNotifications =>
        prevNotifications.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        )
      );
      updateUnreadCount();
    } catch (err) {
      console.error('Error marking notification as read:', err);
      setError(err.message);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    if (!authState.user) return;
    
    try {
      const { error } = await markAllNotificationsAsRead(authState.user.id);
      
      if (error) throw error;
      
      setNotifications(prevNotifications =>
        prevNotifications.map(n => ({ ...n, read: true }))
      );
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
      setError(err.message);
    }
  };

  // Delete a notification
  const deleteNotification = async (notificationId) => {
    try {
      // In a real implementation, we would call a Supabase function to delete the notification
      // For now, we'll just update the local state
      setNotifications(prevNotifications =>
        prevNotifications.filter(n => n.id !== notificationId)
      );
      updateUnreadCount();
    } catch (err) {
      console.error('Error deleting notification:', err);
      setError(err.message);
    }
  };

  // Update unread count
  const updateUnreadCount = () => {
    const count = notifications.filter(n => !n.read).length;
    setUnreadCount(count);
  };

  return (
    <NotificationContext.Provider
      value={{
        expoPushToken,
        notification,
        notifications,
        unreadCount,
        sendPushNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        refreshNotifications,
        loading,
        error,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

// Helper function to register for push notifications
async function registerForPushNotificationsAsync() {
  let token;
  
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return;
    }
    
    token = (await Notifications.getExpoPushTokenAsync()).data;
  } else {
    console.log('Must use physical device for Push Notifications');
  }

  return token;
}