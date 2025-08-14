-- Row Level Security Policies for Doctor Consultation App

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispute_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_availability ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
DECLARE
  is_admin BOOLEAN;
BEGIN
  SELECT (role = 'admin') INTO is_admin FROM profiles WHERE id = auth.uid();
  RETURN COALESCE(is_admin, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is doctor
CREATE OR REPLACE FUNCTION is_doctor()
RETURNS BOOLEAN AS $$
DECLARE
  is_doctor BOOLEAN;
BEGIN
  SELECT (role = 'doctor') INTO is_doctor FROM profiles WHERE id = auth.uid();
  RETURN COALESCE(is_doctor, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is patient
CREATE OR REPLACE FUNCTION is_patient()
RETURNS BOOLEAN AS $$
DECLARE
  is_patient BOOLEAN;
BEGIN
  SELECT (role = 'patient') INTO is_patient FROM profiles WHERE id = auth.uid();
  RETURN COALESCE(is_patient, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PROFILES TABLE POLICIES

-- Everyone can read their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Doctors can view patient profiles they have appointments with
CREATE POLICY "Doctors can view patient profiles they have appointments with"
  ON profiles FOR SELECT
  USING (
    is_doctor() AND 
    EXISTS (
      SELECT 1 FROM appointments 
      WHERE doctor_id = auth.uid() AND patient_id = profiles.id
    )
  );

-- Patients can view doctor profiles they have appointments with
CREATE POLICY "Patients can view doctor profiles they have appointments with"
  ON profiles FOR SELECT
  USING (
    is_patient() AND 
    EXISTS (
      SELECT 1 FROM appointments 
      WHERE patient_id = auth.uid() AND doctor_id = profiles.id
    )
  );

-- Patients can view all doctor profiles for booking
CREATE POLICY "Patients can view all doctor profiles"
  ON profiles FOR SELECT
  USING (is_patient() AND profiles.role = 'doctor');

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Admins can view and update all profiles
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  USING (is_admin());

-- APPOINTMENTS TABLE POLICIES

-- Patients can view their own appointments
CREATE POLICY "Patients can view own appointments"
  ON appointments FOR SELECT
  USING (is_patient() AND patient_id = auth.uid());

-- Doctors can view their own appointments
CREATE POLICY "Doctors can view own appointments"
  ON appointments FOR SELECT
  USING (is_doctor() AND doctor_id = auth.uid());

-- Patients can create appointments
CREATE POLICY "Patients can create appointments"
  ON appointments FOR INSERT
  WITH CHECK (is_patient() AND patient_id = auth.uid());

-- Patients can update their own appointments
CREATE POLICY "Patients can update own appointments"
  ON appointments FOR UPDATE
  USING (is_patient() AND patient_id = auth.uid());

-- Doctors can update their own appointments
CREATE POLICY "Doctors can update own appointments"
  ON appointments FOR UPDATE
  USING (is_doctor() AND doctor_id = auth.uid());

-- Admins can view and manage all appointments
CREATE POLICY "Admins can view all appointments"
  ON appointments FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update all appointments"
  ON appointments FOR UPDATE
  USING (is_admin());

CREATE POLICY "Admins can delete appointments"
  ON appointments FOR DELETE
  USING (is_admin());

-- MEDICAL RECORDS TABLE POLICIES

-- Patients can view their own medical records
CREATE POLICY "Patients can view own medical records"
  ON medical_records FOR SELECT
  USING (is_patient() AND patient_id = auth.uid());

-- Doctors can view medical records they created
CREATE POLICY "Doctors can view medical records they created"
  ON medical_records FOR SELECT
  USING (is_doctor() AND doctor_id = auth.uid());

-- Doctors can create medical records for their patients
CREATE POLICY "Doctors can create medical records"
  ON medical_records FOR INSERT
  WITH CHECK (is_doctor() AND doctor_id = auth.uid());

-- Doctors can update medical records they created
CREATE POLICY "Doctors can update medical records they created"
  ON medical_records FOR UPDATE
  USING (is_doctor() AND doctor_id = auth.uid());

-- Admins can view and manage all medical records
CREATE POLICY "Admins can view all medical records"
  ON medical_records FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update all medical records"
  ON medical_records FOR UPDATE
  USING (is_admin());

-- CHAT MESSAGES TABLE POLICIES

-- Users can view messages they sent or received
CREATE POLICY "Users can view messages they sent or received"
  ON chat_messages FOR SELECT
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

-- Users can send messages
CREATE POLICY "Users can send messages"
  ON chat_messages FOR INSERT
  WITH CHECK (sender_id = auth.uid());

-- Users can update read status of messages they received
CREATE POLICY "Users can update read status of received messages"
  ON chat_messages FOR UPDATE
  USING (receiver_id = auth.uid());

-- Admins can view all messages
CREATE POLICY "Admins can view all messages"
  ON chat_messages FOR SELECT
  USING (is_admin());

-- DISPUTES TABLE POLICIES

-- Patients can view disputes they created
CREATE POLICY "Patients can view own disputes"
  ON disputes FOR SELECT
  USING (is_patient() AND patient_id = auth.uid());

-- Doctors can view disputes related to them
CREATE POLICY "Doctors can view disputes related to them"
  ON disputes FOR SELECT
  USING (is_doctor() AND doctor_id = auth.uid());

-- Patients can create disputes
CREATE POLICY "Patients can create disputes"
  ON disputes FOR INSERT
  WITH CHECK (is_patient() AND patient_id = auth.uid());

-- Patients can update their own disputes
CREATE POLICY "Patients can update own disputes"
  ON disputes FOR UPDATE
  USING (is_patient() AND patient_id = auth.uid());

-- Admins can view and manage all disputes
CREATE POLICY "Admins can view all disputes"
  ON disputes FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update all disputes"
  ON disputes FOR UPDATE
  USING (is_admin());

-- DISPUTE MESSAGES TABLE POLICIES

-- Users can view messages in disputes they're involved in
CREATE POLICY "Users can view messages in disputes they're involved in"
  ON dispute_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM disputes
      WHERE disputes.id = dispute_messages.dispute_id
      AND (disputes.patient_id = auth.uid() OR disputes.doctor_id = auth.uid())
    )
  );

-- Users can send messages in disputes they're involved in
CREATE POLICY "Users can send messages in disputes they're involved in"
  ON dispute_messages FOR INSERT
  WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM disputes
      WHERE disputes.id = dispute_messages.dispute_id
      AND (disputes.patient_id = auth.uid() OR disputes.doctor_id = auth.uid())
    )
  );

-- Admins can view and manage all dispute messages
CREATE POLICY "Admins can view all dispute messages"
  ON dispute_messages FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update all dispute messages"
  ON dispute_messages FOR UPDATE
  USING (is_admin());

-- NOTIFICATIONS TABLE POLICIES

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (user_id = auth.uid());

-- Users can update read status of their notifications
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (user_id = auth.uid());

-- System can insert notifications for any user
CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  WITH CHECK (TRUE);

-- TRANSACTIONS TABLE POLICIES

-- Patients can view their own transactions
CREATE POLICY "Patients can view own transactions"
  ON transactions FOR SELECT
  USING (is_patient() AND patient_id = auth.uid());

-- Doctors can view transactions related to them
CREATE POLICY "Doctors can view transactions related to them"
  ON transactions FOR SELECT
  USING (is_doctor() AND doctor_id = auth.uid());

-- System can insert transactions
CREATE POLICY "System can insert transactions"
  ON transactions FOR INSERT
  WITH CHECK (TRUE);

-- Admins can view and manage all transactions
CREATE POLICY "Admins can view all transactions"
  ON transactions FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update all transactions"
  ON transactions FOR UPDATE
  USING (is_admin());

-- DOCTOR AVAILABILITY TABLE POLICIES

-- Doctors can view and manage their own availability
CREATE POLICY "Doctors can view own availability"
  ON doctor_availability FOR SELECT
  USING (is_doctor() AND doctor_id = auth.uid());

CREATE POLICY "Doctors can insert own availability"
  ON doctor_availability FOR INSERT
  WITH CHECK (is_doctor() AND doctor_id = auth.uid());

CREATE POLICY "Doctors can update own availability"
  ON doctor_availability FOR UPDATE
  USING (is_doctor() AND doctor_id = auth.uid());

CREATE POLICY "Doctors can delete own availability"
  ON doctor_availability FOR DELETE
  USING (is_doctor() AND doctor_id = auth.uid());

-- Patients can view doctor availability
CREATE POLICY "Patients can view doctor availability"
  ON doctor_availability FOR SELECT
  USING (is_patient());

-- Admins can view and manage all doctor availability
CREATE POLICY "Admins can view all doctor availability"
  ON doctor_availability FOR SELECT
  USING (is_admin());

CREATE POLICY "Admins can update all doctor availability"
  ON doctor_availability FOR UPDATE
  USING (is_admin());