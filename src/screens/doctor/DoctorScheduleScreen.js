import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Text,
  Title,
  Subheading,
  Card,
  Button,
  Switch,
  Divider,
  ActivityIndicator,
  Portal,
  Dialog,
  TextInput,
  IconButton,
  Chip,
  useTheme,
} from 'react-native-paper';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for doctor schedule
const mockSchedule = {
  weeklySchedule: {
    monday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    tuesday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    wednesday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    thursday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    friday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    saturday: { available: true, slots: ['09:00 AM - 12:00 PM'] },
    sunday: { available: false, slots: [] },
  },
  specialDates: {
    '2023-11-25': { available: false, reason: 'Personal Leave' },
    '2023-12-25': { available: false, reason: 'Christmas Holiday' },
    '2024-01-01': { available: false, reason: 'New Year Holiday' },
  },
  bookedSlots: [
    { date: '2023-11-15', time: '10:00 AM', patientName: 'David Wilson', type: 'video' },
    { date: '2023-11-15', time: '11:30 AM', patientName: 'Sarah Johnson', type: 'video' },
    { date: '2023-11-15', time: '02:00 PM', patientName: 'Michael Brown', type: 'chat' },
    { date: '2023-11-16', time: '09:30 AM', patientName: 'Emily Davis', type: 'video' },
  ],
};

const timeSlots = [
  '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
  '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM',
];

const DoctorScheduleScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [schedule, setSchedule] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [specialDateDialogVisible, setSpecialDateDialogVisible] = useState(false);
  const [slotDialogVisible, setSlotDialogVisible] = useState(false);
  const [specialDateReason, setSpecialDateReason] = useState('');
  const [specialDateAvailable, setSpecialDateAvailable] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [slotStartTime, setSlotStartTime] = useState('');
  const [slotEndTime, setSlotEndTime] = useState('');
  const [markedDates, setMarkedDates] = useState({});
  
  const theme = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    // In a real app, we would fetch data from an API
    // For now, we'll use mock data
    setTimeout(() => {
      setSchedule(mockSchedule);
      setLoading(false);
      updateMarkedDates(mockSchedule);
    }, 1000);
  }, []);

  const updateMarkedDates = (scheduleData) => {
    if (!scheduleData) return;
    
    const today = new Date();
    const marked = {};
    
    // Mark special dates
    Object.entries(scheduleData.specialDates).forEach(([date, info]) => {
      marked[date] = {
        selected: true,
        selectedColor: info.available ? '#4CAF50' : '#F44336',
        dotColor: info.available ? '#4CAF50' : '#F44336',
        marked: true,
      };
    });
    
    // Mark dates with booked appointments
    scheduleData.bookedSlots.forEach(slot => {
      if (marked[slot.date]) {
        marked[slot.date].dots = [...(marked[slot.date].dots || []), { color: '#2196F3' }];
      } else {
        marked[slot.date] = {
          marked: true,
          dots: [{ color: '#2196F3' }],
        };
      }
    });
    
    // Mark today
    const todayStr = today.toISOString().split('T')[0];
    marked[todayStr] = {
      ...marked[todayStr],
      selected: true,
      selectedColor: '#FFC107',
    };
    
    setMarkedDates(marked);
    setSelectedDate(todayStr);
    setSelectedDay(getDayOfWeek(new Date(todayStr)));
  };

  const getDayOfWeek = (date) => {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[date.getDay()];
  };

  const handleDateSelect = (day) => {
    const selectedDate = day.dateString;
    setSelectedDate(selectedDate);
    setSelectedDay(getDayOfWeek(new Date(selectedDate)));
  };

  const handleToggleDayAvailability = (day) => {
    setSchedule(prev => ({
      ...prev,
      weeklySchedule: {
        ...prev.weeklySchedule,
        [day]: {
          ...prev.weeklySchedule[day],
          available: !prev.weeklySchedule[day].available,
        },
      },
    }));
  };

  const handleAddSpecialDate = () => {
    if (!selectedDate) {
      Alert.alert('Error', 'Please select a date first');
      return;
    }
    
    if (!specialDateAvailable && !specialDateReason) {
      Alert.alert('Error', 'Please provide a reason for unavailability');
      return;
    }
    
    const updatedSpecialDates = {
      ...schedule.specialDates,
      [selectedDate]: {
        available: specialDateAvailable,
        reason: specialDateReason,
      },
    };
    
    setSchedule(prev => ({
      ...prev,
      specialDates: updatedSpecialDates,
    }));
    
    // Update marked dates
    setMarkedDates(prev => ({
      ...prev,
      [selectedDate]: {
        ...prev[selectedDate],
        selected: true,
        selectedColor: specialDateAvailable ? '#4CAF50' : '#F44336',
        dotColor: specialDateAvailable ? '#4CAF50' : '#F44336',
        marked: true,
      },
    }));
    
    setSpecialDateDialogVisible(false);
    setSpecialDateReason('');
    setSpecialDateAvailable(false);
  };

  const handleRemoveSpecialDate = () => {
    if (!selectedDate || !schedule.specialDates[selectedDate]) {
      return;
    }
    
    const { [selectedDate]: _, ...restSpecialDates } = schedule.specialDates;
    
    setSchedule(prev => ({
      ...prev,
      specialDates: restSpecialDates,
    }));
    
    // Update marked dates
    const { [selectedDate]: __, ...restMarkedDates } = markedDates;
    setMarkedDates(restMarkedDates);
    
    Alert.alert('Success', 'Special date removed successfully');
  };

  const handleAddTimeSlot = () => {
    if (!slotStartTime || !slotEndTime) {
      Alert.alert('Error', 'Please select both start and end times');
      return;
    }
    
    const newSlot = `${slotStartTime} - ${slotEndTime}`;
    
    if (editingSlot !== null) {
      // Update existing slot
      const updatedSlots = [...schedule.weeklySchedule[selectedDay].slots];
      updatedSlots[editingSlot] = newSlot;
      
      setSchedule(prev => ({
        ...prev,
        weeklySchedule: {
          ...prev.weeklySchedule,
          [selectedDay]: {
            ...prev.weeklySchedule[selectedDay],
            slots: updatedSlots,
          },
        },
      }));
    } else {
      // Add new slot
      if (schedule.weeklySchedule[selectedDay].slots.includes(newSlot)) {
        Alert.alert('Error', 'This time slot already exists');
        return;
      }
      
      setSchedule(prev => ({
        ...prev,
        weeklySchedule: {
          ...prev.weeklySchedule,
          [selectedDay]: {
            ...prev.weeklySchedule[selectedDay],
            slots: [...prev.weeklySchedule[selectedDay].slots, newSlot],
          },
        },
      }));
    }
    
    setSlotDialogVisible(false);
    setSlotStartTime('');
    setSlotEndTime('');
    setEditingSlot(null);
  };

  const handleEditTimeSlot = (index) => {
    const slot = schedule.weeklySchedule[selectedDay].slots[index];
    const [start, end] = slot.split(' - ');
    
    setSlotStartTime(start);
    setSlotEndTime(end);
    setEditingSlot(index);
    setSlotDialogVisible(true);
  };

  const handleDeleteTimeSlot = (index) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this time slot?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedSlots = schedule.weeklySchedule[selectedDay].slots.filter((_, i) => i !== index);
            
            setSchedule(prev => ({
              ...prev,
              weeklySchedule: {
                ...prev.weeklySchedule,
                [selectedDay]: {
                  ...prev.weeklySchedule[selectedDay],
                  slots: updatedSlots,
                },
              },
            }));
          },
        },
      ]
    );
  };

  const handleSaveSchedule = async () => {
    setSaving(true);
    
    try {
      // In a real app, we would call an API to update the schedule
      // For now, we'll simulate an API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      Alert.alert('Success', 'Schedule updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update schedule. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const getBookedSlotsForSelectedDate = () => {
    if (!schedule || !selectedDate) return [];
    
    return schedule.bookedSlots.filter(slot => slot.date === selectedDate);
  };

  const isSpecialDate = () => {
    return schedule && schedule.specialDates && schedule.specialDates[selectedDate];
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading schedule...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.calendarCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Calendar</Title>
          <Calendar
            onDayPress={handleDateSelect}
            markedDates={{
              ...markedDates,
              [selectedDate]: {
                ...markedDates[selectedDate],
                selected: true,
                selectedColor: markedDates[selectedDate]?.selectedColor || theme.colors.primary,
              },
            }}
            theme={{
              todayTextColor: theme.colors.primary,
              arrowColor: theme.colors.primary,
              monthTextColor: theme.colors.primary,
              textMonthFontWeight: 'bold',
              textDayFontSize: 14,
              textMonthFontSize: 16,
            }}
            markingType="multi-dot"
          />
          
          <View style={styles.legendContainer}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#2196F3' }]} />
              <Text style={styles.legendText}>Booked Appointments</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
              <Text style={styles.legendText}>Special Available Day</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#F44336' }]} />
              <Text style={styles.legendText}>Unavailable Day</Text>
            </View>
          </View>
        </Card.Content>
      </Card>
      
      <Card style={styles.sectionCard}>
        <Card.Content>
          <View style={styles.dateHeaderContainer}>
            <Title style={styles.sectionTitle}>
              {new Date(selectedDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Title>
            
            {isSpecialDate() ? (
              <Button
                mode="outlined"
                onPress={handleRemoveSpecialDate}
                icon="delete"
                style={styles.specialDateButton}
              >
                Remove Special
              </Button>
            ) : (
              <Button
                mode="outlined"
                onPress={() => setSpecialDateDialogVisible(true)}
                icon="calendar-plus"
                style={styles.specialDateButton}
              >
                Mark as Special
              </Button>
            )}
          </View>
          
          {isSpecialDate() && (
            <View style={styles.specialDateInfo}>
              <Text style={styles.specialDateStatus}>
                {schedule.specialDates[selectedDate].available ? 'Available' : 'Unavailable'}
              </Text>
              {!schedule.specialDates[selectedDate].available && (
                <Text style={styles.specialDateReason}>
                  Reason: {schedule.specialDates[selectedDate].reason}
                </Text>
              )}
            </View>
          )}
          
          <Divider style={styles.divider} />
          
          <Subheading style={styles.subheading}>Booked Appointments</Subheading>
          
          {getBookedSlotsForSelectedDate().length > 0 ? (
            getBookedSlotsForSelectedDate().map((slot, index) => (
              <View key={index} style={styles.bookedSlot}>
                <View style={styles.bookedSlotInfo}>
                  <Text style={styles.bookedSlotTime}>{slot.time}</Text>
                  <Text style={styles.bookedSlotPatient}>{slot.patientName}</Text>
                </View>
                <Chip
                  style={[styles.typeChip, slot.type === 'video' ? styles.videoChip : styles.chatChip]}
                  textStyle={{ color: '#FFFFFF' }}
                  icon={slot.type === 'video' ? 'video' : 'chat'}
                >
                  {slot.type === 'video' ? 'Video' : 'Chat'}
                </Chip>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No appointments booked for this date</Text>
          )}
        </Card.Content>
      </Card>
      
      <Card style={styles.sectionCard}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Weekly Schedule</Title>
          
          {Object.entries(schedule.weeklySchedule).map(([day, { available, slots }]) => (
            <View key={day} style={styles.daySchedule}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayName}>{day.charAt(0).toUpperCase() + day.slice(1)}</Text>
                <Switch
                  value={available}
                  onValueChange={() => handleToggleDayAvailability(day)}
                  color={theme.colors.primary}
                />
              </View>
              
              {day === selectedDay && (
                <View style={styles.daySlots}>
                  {available ? (
                    <>
                      {slots.length > 0 ? (
                        slots.map((slot, index) => (
                          <View key={index} style={styles.timeSlot}>
                            <Text style={styles.timeSlotText}>{slot}</Text>
                            <View style={styles.slotActions}>
                              <IconButton
                                icon="pencil"
                                size={20}
                                onPress={() => handleEditTimeSlot(index)}
                              />
                              <IconButton
                                icon="delete"
                                size={20}
                                onPress={() => handleDeleteTimeSlot(index)}
                              />
                            </View>
                          </View>
                        ))
                      ) : (
                        <Text style={styles.emptyText}>No time slots added yet</Text>
                      )}
                      
                      <Button
                        mode="outlined"
                        onPress={() => {
                          setSlotStartTime('');
                          setSlotEndTime('');
                          setEditingSlot(null);
                          setSlotDialogVisible(true);
                        }}
                        icon="plus"
                        style={styles.addSlotButton}
                      >
                        Add Time Slot
                      </Button>
                    </>
                  ) : (
                    <Text style={styles.unavailableText}>Not Available</Text>
                  )}
                </View>
              )}
            </View>
          ))}
        </Card.Content>
      </Card>
      
      <Button
        mode="contained"
        onPress={handleSaveSchedule}
        style={styles.saveButton}
        loading={saving}
        disabled={saving}
      >
        Save Schedule
      </Button>
      
      <Portal>
        {/* Special Date Dialog */}
        <Dialog visible={specialDateDialogVisible} onDismiss={() => setSpecialDateDialogVisible(false)}>
          <Dialog.Title>Mark as Special Date</Dialog.Title>
          <Dialog.Content>
            <View style={styles.specialDateSwitch}>
              <Text>Available on this date?</Text>
              <Switch
                value={specialDateAvailable}
                onValueChange={setSpecialDateAvailable}
                color={theme.colors.primary}
              />
            </View>
            
            {!specialDateAvailable && (
              <TextInput
                label="Reason for unavailability"
                value={specialDateReason}
                onChangeText={setSpecialDateReason}
                style={styles.dialogInput}
              />
            )}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSpecialDateDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddSpecialDate}>Save</Button>
          </Dialog.Actions>
        </Dialog>
        
        {/* Time Slot Dialog */}
        <Dialog visible={slotDialogVisible} onDismiss={() => setSlotDialogVisible(false)}>
          <Dialog.Title>{editingSlot !== null ? 'Edit Time Slot' : 'Add Time Slot'}</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.dialogLabel}>Start Time:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timePickerScroll}>
              <View style={styles.timePicker}>
                {timeSlots.map((time, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.timeOption,
                      slotStartTime === time && styles.selectedTimeOption,
                    ]}
                    onPress={() => setSlotStartTime(time)}
                  >
                    <Text
                      style={[
                        styles.timeOptionText,
                        slotStartTime === time && styles.selectedTimeOptionText,
                      ]}
                    >
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            
            <Text style={styles.dialogLabel}>End Time:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timePickerScroll}>
              <View style={styles.timePicker}>
                {timeSlots.map((time, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.timeOption,
                      slotEndTime === time && styles.selectedTimeOption,
                    ]}
                    onPress={() => setSlotEndTime(time)}
                  >
                    <Text
                      style={[
                        styles.timeOptionText,
                        slotEndTime === time && styles.selectedTimeOptionText,
                      ]}
                    >
                      {time}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setSlotDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddTimeSlot}>{editingSlot !== null ? 'Update' : 'Add'}</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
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
  calendarCard: {
    margin: 16,
    borderRadius: 8,
  },
  sectionCard: {
    margin: 16,
    marginTop: 0,
    borderRadius: 8,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  dateHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  specialDateButton: {
    marginBottom: 16,
  },
  specialDateInfo: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  specialDateStatus: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  specialDateReason: {
    color: '#666',
  },
  divider: {
    marginVertical: 16,
  },
  subheading: {
    marginBottom: 12,
  },
  bookedSlot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 8,
  },
  bookedSlotInfo: {
    flex: 1,
  },
  bookedSlotTime: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  bookedSlotPatient: {
    color: '#666',
  },
  typeChip: {
    height: 28,
  },
  videoChip: {
    backgroundColor: '#2196F3',
  },
  chatChip: {
    backgroundColor: '#4CAF50',
  },
  daySchedule: {
    marginBottom: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dayName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  daySlots: {
    marginTop: 8,
    paddingLeft: 16,
  },
  timeSlot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  timeSlotText: {
    color: '#333',
  },
  slotActions: {
    flexDirection: 'row',
  },
  addSlotButton: {
    marginTop: 16,
  },
  unavailableText: {
    color: '#999',
    fontStyle: 'italic',
    padding: 8,
  },
  saveButton: {
    margin: 16,
  },
  specialDateSwitch: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  dialogInput: {
    marginBottom: 12,
  },
  dialogLabel: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  timePickerScroll: {
    maxHeight: 150,
    marginBottom: 16,
  },
  timePicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 8,
  },
  timeOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#f0f0f0',
  },
  selectedTimeOption: {
    backgroundColor: '#2196F3',
  },
  timeOptionText: {
    color: '#333',
  },
  selectedTimeOptionText: {
    color: '#FFFFFF',
  },
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
    padding: 8,
  },
});

export default DoctorScheduleScreen;