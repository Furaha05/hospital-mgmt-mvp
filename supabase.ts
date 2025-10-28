import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'admin' | 'doctor' | 'receptionist';
export type DoctorStatus = 'active' | 'inactive' | 'on_leave';
export type PatientGender = 'male' | 'female' | 'other';
export type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'cancelled';
export type PaymentMethod = 'cash' | 'card' | 'insurance' | 'online';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Doctor {
  id: string;
  user_id: string | null;
  specialization: string;
  qualification: string;
  consultation_fee: number;
  available_days: string[];
  available_start_time: string;
  available_end_time: string;
  status: DoctorStatus;
  created_at: string;
  profiles?: Profile;
}

export interface Patient {
  id: string;
  full_name: string;
  date_of_birth: string;
  gender: PatientGender;
  email: string | null;
  phone: string;
  address: string | null;
  blood_group: string | null;
  insurance_provider: string | null;
  insurance_number: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  reason: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  patients?: Patient;
  doctors?: Doctor;
}

export interface MedicalRecord {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_id: string | null;
  diagnosis: string;
  symptoms: string | null;
  prescriptions: any[];
  lab_results: any[];
  notes: string | null;
  record_date: string;
  created_at: string;
  updated_at: string;
  patients?: Patient;
  doctors?: Doctor;
}

export interface BillingItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Billing {
  id: string;
  patient_id: string;
  appointment_id: string | null;
  invoice_number: string;
  items: BillingItem[];
  subtotal: number;
  tax: number;
  total_amount: number;
  amount_paid: number;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod | null;
  payment_date: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  patients?: Patient;
}
