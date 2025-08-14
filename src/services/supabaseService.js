import supabase from '../utils/supabase';

// User and Profile Services
export const getUserProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return { data: null, error };
  }
};

export const updateUserProfile = async (userId, updates) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId);
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating user profile:', error);
    return { data: null, error };
  }
};

// Appointment Services
export const getAppointments = async (userId, role, status = null) => {
  try {
    let query = supabase
      .from('appointments')
      .select(`
        *,
        patient:profiles!appointments_patient_id_fkey(*),
        doctor:profiles!appointments_doctor_id_fkey(*)
      `);
    
    // Filter by user role
    if (role === 'patient') {
      query = query.eq('patient_id', userId);
    } else if (role === 'doctor') {
      query = query.eq('doctor_id', userId);
    }
    
    // Filter by status if provided
    if (status) {
      query = query.eq('status', status);
    }
    
    // Order by appointment date
    query = query.order('appointment_date', { ascending: true });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return { data: null, error };
  }
};

export const createAppointment = async (appointmentData) => {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .insert([appointmentData])
      .select();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error creating appointment:', error);
    return { data: null, error };
  }
};

export const updateAppointment = async (appointmentId, updates) => {
  try {
    const { data, error } = await supabase
      .from('appointments')
      .update(updates)
      .eq('id', appointmentId)
      .select();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating appointment:', error);
    return { data: null, error };
  }
};

// Chat Services
export const getMessages = async (senderId, receiverId) => {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .or(`sender_id.eq.${senderId},receiver_id.eq.${senderId}`)
      .or(`sender_id.eq.${receiverId},receiver_id.eq.${receiverId}`)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching messages:', error);
    return { data: null, error };
  }
};

export const getAppointmentMessages = async (appointmentId) => {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('appointment_id', appointmentId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching appointment messages:', error);
    return { data: null, error };
  }
};

export const sendMessage = async (messageData) => {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert([messageData])
      .select();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error sending message:', error);
    return { data: null, error };
  }
};

export const markMessagesAsRead = async (senderId, receiverId) => {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .update({ read: true })
      .eq('sender_id', senderId)
      .eq('receiver_id', receiverId)
      .eq('read', false);
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error marking messages as read:', error);
    return { data: null, error };
  }
};

// Medical Records Services
export const getMedicalRecords = async (patientId, doctorId = null) => {
  try {
    let query = supabase
      .from('medical_records')
      .select(`
        *,
        patient:profiles!medical_records_patient_id_fkey(*),
        doctor:profiles!medical_records_doctor_id_fkey(*),
        appointment:appointments(*)
      `)
      .eq('patient_id', patientId);
    
    if (doctorId) {
      query = query.eq('doctor_id', doctorId);
    }
    
    query = query.order('created_at', { ascending: false });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching medical records:', error);
    return { data: null, error };
  }
};

export const createMedicalRecord = async (recordData) => {
  try {
    const { data, error } = await supabase
      .from('medical_records')
      .insert([recordData])
      .select();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error creating medical record:', error);
    return { data: null, error };
  }
};

// Dispute Services
export const getDisputes = async (userId, role) => {
  try {
    let query = supabase
      .from('disputes')
      .select(`
        *,
        patient:profiles!disputes_patient_id_fkey(*),
        doctor:profiles!disputes_doctor_id_fkey(*),
        appointment:appointments(*)
      `);
    
    if (role === 'patient') {
      query = query.eq('patient_id', userId);
    } else if (role === 'doctor') {
      query = query.eq('doctor_id', userId);
    }
    
    query = query.order('created_at', { ascending: false });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching disputes:', error);
    return { data: null, error };
  }
};

export const getDisputeById = async (disputeId) => {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .select(`
        *,
        patient:profiles!disputes_patient_id_fkey(*),
        doctor:profiles!disputes_doctor_id_fkey(*),
        appointment:appointments(*)
      `)
      .eq('id', disputeId)
      .single();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching dispute:', error);
    return { data: null, error };
  }
};

export const getDisputeMessages = async (disputeId) => {
  try {
    const { data, error } = await supabase
      .from('dispute_messages')
      .select(`
        *,
        sender:profiles(*)
      `)
      .eq('dispute_id', disputeId)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching dispute messages:', error);
    return { data: null, error };
  }
};

export const createDispute = async (disputeData) => {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .insert([disputeData])
      .select();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error creating dispute:', error);
    return { data: null, error };
  }
};

export const sendDisputeMessage = async (messageData) => {
  try {
    const { data, error } = await supabase
      .from('dispute_messages')
      .insert([messageData])
      .select();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error sending dispute message:', error);
    return { data: null, error };
  }
};

export const updateDisputeStatus = async (disputeId, status) => {
  try {
    const { data, error } = await supabase
      .from('disputes')
      .update({ status, updated_at: new Date() })
      .eq('id', disputeId)
      .select();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating dispute status:', error);
    return { data: null, error };
  }
};

// Notification Services
export const getNotifications = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return { data: null, error };
  }
};

export const markNotificationAsRead = async (notificationId) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId);
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return { data: null, error };
  }
};

export const markAllNotificationsAsRead = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false);
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return { data: null, error };
  }
};

// Transaction Services
export const getTransactions = async (userId, role) => {
  try {
    let query = supabase
      .from('transactions')
      .select(`
        *,
        patient:profiles!transactions_patient_id_fkey(*),
        doctor:profiles!transactions_doctor_id_fkey(*),
        appointment:appointments(*)
      `);
    
    if (role === 'patient') {
      query = query.eq('patient_id', userId);
    } else if (role === 'doctor') {
      query = query.eq('doctor_id', userId);
    }
    
    query = query.order('created_at', { ascending: false });
    
    const { data, error } = await query;
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return { data: null, error };
  }
};

// Doctor Availability Services
export const getDoctorAvailability = async (doctorId) => {
  try {
    const { data, error } = await supabase
      .from('doctor_availability')
      .select('*')
      .eq('doctor_id', doctorId)
      .order('day_of_week', { ascending: true })
      .order('start_time', { ascending: true });
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error fetching doctor availability:', error);
    return { data: null, error };
  }
};

export const updateDoctorAvailability = async (availabilityId, updates) => {
  try {
    const { data, error } = await supabase
      .from('doctor_availability')
      .update(updates)
      .eq('id', availabilityId);
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error updating doctor availability:', error);
    return { data: null, error };
  }
};

export const createDoctorAvailability = async (availabilityData) => {
  try {
    const { data, error } = await supabase
      .from('doctor_availability')
      .insert([availabilityData])
      .select();
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error creating doctor availability:', error);
    return { data: null, error };
  }
};

export const deleteDoctorAvailability = async (availabilityId) => {
  try {
    const { data, error } = await supabase
      .from('doctor_availability')
      .delete()
      .eq('id', availabilityId);
    
    if (error) throw error;
    return { data, error: null };
  } catch (error) {
    console.error('Error deleting doctor availability:', error);
    return { data: null, error };
  }
};

// Real-time subscriptions
export const subscribeToMessages = (senderId, receiverId, callback) => {
  return supabase
    .channel('chat_messages_channel')
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'chat_messages',
      filter: `sender_id=eq.${senderId},receiver_id=eq.${receiverId}`,
    }, callback)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'chat_messages',
      filter: `sender_id=eq.${receiverId},receiver_id=eq.${senderId}`,
    }, callback)
    .subscribe();
};

export const subscribeToAppointmentMessages = (appointmentId, callback) => {
  return supabase
    .channel(`appointment_messages_${appointmentId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'chat_messages',
      filter: `appointment_id=eq.${appointmentId}`,
    }, callback)
    .subscribe();
};

export const subscribeToDisputeMessages = (disputeId, callback) => {
  return supabase
    .channel(`dispute_messages_${disputeId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'dispute_messages',
      filter: `dispute_id=eq.${disputeId}`,
    }, callback)
    .subscribe();
};

export const subscribeToNotifications = (userId, callback) => {
  return supabase
    .channel(`notifications_${userId}`)
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'notifications',
      filter: `user_id=eq.${userId}`,
    }, callback)
    .subscribe();
};

export const subscribeToAppointments = (userId, role, callback) => {
  const filter = role === 'patient' 
    ? `patient_id=eq.${userId}` 
    : `doctor_id=eq.${userId}`;
  
  return supabase
    .channel(`appointments_${userId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'appointments',
      filter,
    }, callback)
    .subscribe();
};