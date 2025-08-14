import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class NotificationService {
  constructor() {
    this.expoPushToken = null;
    this.notificationListener = null;
    this.responseListener = null;
  }

  // Initialize notification service
  async init(onNotification, onNotificationResponse) {
    // Check if we already have permission
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // If we don't have permission, ask for it
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    // If we still don't have permission, return
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return;
    }

    // Get the token that uniquely identifies this device
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    try {
      const token = await this.registerForPushNotificationsAsync();
      this.expoPushToken = token;
      
      // Save token to secure storage
      await SecureStore.setItemAsync('expoPushToken', token || '');
      
      // Set up notification listeners
      this.notificationListener = Notifications.addNotificationReceivedListener(onNotification);
      this.responseListener = Notifications.addNotificationResponseReceivedListener(onNotificationResponse);
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  }

  // Register for push notifications
  async registerForPushNotificationsAsync() {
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
      
      // Get the token that uniquely identifies this device
      token = (await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
      })).data;
    } else {
      console.log('Must use physical device for Push Notifications');
    }

    return token;
  }

  // Clean up notification listeners
  cleanup() {
    if (this.notificationListener) {
      Notifications.removeNotificationSubscription(this.notificationListener);
    }
    if (this.responseListener) {
      Notifications.removeNotificationSubscription(this.responseListener);
    }
  }

  // Schedule a local notification
  async scheduleLocalNotification(title, body, data = {}, trigger = null) {
    try {
      const notificationContent = {
        title,
        body,
        data,
        sound: true,
      };

      // Default trigger is immediate notification
      const notificationTrigger = trigger || null;

      // Schedule the notification
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: notificationContent,
        trigger: notificationTrigger,
      });

      return notificationId;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  }

  // Schedule an appointment reminder
  async scheduleAppointmentReminder(appointment) {
    const { id, doctorName, date, time, type } = appointment;
    
    // Calculate notification time (1 hour before appointment)
    const appointmentDate = new Date(`${date}T${time}`);
    const reminderDate = new Date(appointmentDate);
    reminderDate.setHours(reminderDate.getHours() - 1);
    
    // Only schedule if the reminder time is in the future
    if (reminderDate > new Date()) {
      const title = 'Upcoming Appointment';
      const body = `You have a ${type} appointment with ${doctorName} in 1 hour.`;
      const data = { appointmentId: id, type: 'appointment_reminder' };
      
      // Set trigger for specific date
      const trigger = {
        date: reminderDate,
      };
      
      return await this.scheduleLocalNotification(title, body, data, trigger);
    }
    
    return null;
  }

  // Schedule a medication reminder
  async scheduleMedicationReminder(medication) {
    const { id, name, dosage, frequency, time } = medication;
    
    // Parse time string (HH:MM) to create Date object
    const [hours, minutes] = time.split(':').map(Number);
    
    // Create a trigger based on frequency
    let trigger;
    
    if (frequency === 'daily') {
      // Daily at specific time
      trigger = {
        hour: hours,
        minute: minutes,
        repeats: true,
      };
    } else if (frequency === 'weekly') {
      // Weekly on specific day and time
      const today = new Date();
      trigger = {
        weekday: today.getDay() + 1, // Next day of the week
        hour: hours,
        minute: minutes,
        repeats: true,
      };
    } else {
      // Default to specific time today
      const reminderDate = new Date();
      reminderDate.setHours(hours, minutes, 0, 0);
      
      // If time has already passed today, schedule for tomorrow
      if (reminderDate < new Date()) {
        reminderDate.setDate(reminderDate.getDate() + 1);
      }
      
      trigger = {
        date: reminderDate,
      };
    }
    
    const title = 'Medication Reminder';
    const body = `Time to take ${name} ${dosage}.`;
    const data = { medicationId: id, type: 'medication_reminder' };
    
    return await this.scheduleLocalNotification(title, body, data, trigger);
  }

  // Handle new message notification
  async showNewMessageNotification(message) {
    const { sender, content, chatId } = message;
    
    const title = `New message from ${sender}`;
    const body = content.length > 100 ? `${content.substring(0, 97)}...` : content;
    const data = { chatId, type: 'new_message' };
    
    return await this.scheduleLocalNotification(title, body, data);
  }

  // Handle appointment status change notification
  async showAppointmentStatusNotification(appointment) {
    const { id, doctorName, status, date, time } = appointment;
    
    let title = '';
    let body = '';
    
    switch (status) {
      case 'confirmed':
        title = 'Appointment Confirmed';
        body = `Your appointment with ${doctorName} on ${date} at ${time} has been confirmed.`;
        break;
      case 'cancelled':
        title = 'Appointment Cancelled';
        body = `Your appointment with ${doctorName} on ${date} at ${time} has been cancelled.`;
        break;
      case 'rescheduled':
        title = 'Appointment Rescheduled';
        body = `Your appointment with ${doctorName} has been rescheduled to ${date} at ${time}.`;
        break;
      default:
        title = 'Appointment Update';
        body = `There's an update to your appointment with ${doctorName} on ${date} at ${time}.`;
    }
    
    const data = { appointmentId: id, type: 'appointment_status' };
    
    return await this.scheduleLocalNotification(title, body, data);
  }

  // Handle prescription notification
  async showNewPrescriptionNotification(prescription) {
    const { id, doctorName } = prescription;
    
    const title = 'New Prescription';
    const body = `Dr. ${doctorName} has sent you a new prescription.`;
    const data = { prescriptionId: id, type: 'new_prescription' };
    
    return await this.scheduleLocalNotification(title, body, data);
  }

  // Handle payment notification
  async showPaymentNotification(payment) {
    const { id, amount, status, doctorName } = payment;
    
    let title = '';
    let body = '';
    
    switch (status) {
      case 'success':
        title = 'Payment Successful';
        body = `Your payment of $${amount} to Dr. ${doctorName} was successful.`;
        break;
      case 'failed':
        title = 'Payment Failed';
        body = `Your payment of $${amount} to Dr. ${doctorName} failed. Please try again.`;
        break;
      case 'refunded':
        title = 'Payment Refunded';
        body = `Your payment of $${amount} to Dr. ${doctorName} has been refunded.`;
        break;
      default:
        title = 'Payment Update';
        body = `There's an update to your payment of $${amount} to Dr. ${doctorName}.`;
    }
    
    const data = { paymentId: id, type: 'payment' };
    
    return await this.scheduleLocalNotification(title, body, data);
  }

  // Cancel a specific notification
  async cancelNotification(notificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      return true;
    } catch (error) {
      console.error('Error cancelling notification:', error);
      return false;
    }
  }

  // Cancel all scheduled notifications
  async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      return true;
    } catch (error) {
      console.error('Error cancelling all notifications:', error);
      return false;
    }
  }

  // Get all scheduled notifications
  async getAllScheduledNotifications() {
    try {
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      return notifications;
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }

  // Get badge count
  async getBadgeCount() {
    try {
      return await Notifications.getBadgeCountAsync();
    } catch (error) {
      console.error('Error getting badge count:', error);
      return 0;
    }
  }

  // Set badge count
  async setBadgeCount(count) {
    try {
      await Notifications.setBadgeCountAsync(count);
      return true;
    } catch (error) {
      console.error('Error setting badge count:', error);
      return false;
    }
  }

  // Increment badge count
  async incrementBadgeCount() {
    try {
      const currentCount = await this.getBadgeCount();
      await this.setBadgeCount(currentCount + 1);
      return currentCount + 1;
    } catch (error) {
      console.error('Error incrementing badge count:', error);
      return null;
    }
  }

  // Reset badge count
  async resetBadgeCount() {
    try {
      await this.setBadgeCount(0);
      return true;
    } catch (error) {
      console.error('Error resetting badge count:', error);
      return false;
    }
  }
}

export default new NotificationService();