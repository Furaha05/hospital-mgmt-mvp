import { useState, useEffect } from 'react';
import { Users, Calendar, DollarSign, FileText, Activity } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Card } from '../ui/Card';

interface Stats {
  totalPatients: number;
  todayAppointments: number;
  pendingPayments: number;
  totalRevenue: number;
  upcomingAppointments: any[];
  recentPatients: any[];
}

export function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalPatients: 0,
    todayAppointments: 0,
    pendingPayments: 0,
    totalRevenue: 0,
    upcomingAppointments: [],
    recentPatients: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];

      const [patientsRes, appointmentsRes, billingRes, upcomingRes, recentPatientsRes] =
        await Promise.all([
          supabase.from('patients').select('id', { count: 'exact', head: true }),
          supabase
            .from('appointments')
            .select('id', { count: 'exact', head: true })
            .eq('appointment_date', today),
          supabase.from('billing').select('total_amount, amount_paid, payment_status'),
          supabase
            .from('appointments')
            .select('*, patients(*), doctors(*, profiles(*))')
            .gte('appointment_date', today)
            .order('appointment_date')
            .order('appointment_time')
            .limit(5),
          supabase
            .from('patients')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(5),
        ]);

      const pendingPayments = (billingRes.data || [])
        .filter((b) => b.payment_status === 'pending' || b.payment_status === 'partial')
        .reduce((sum, b) => sum + (b.total_amount - b.amount_paid), 0);

      const totalRevenue = (billingRes.data || []).reduce(
        (sum, b) => sum + b.amount_paid,
        0
      );

      setStats({
        totalPatients: patientsRes.count || 0,
        todayAppointments: appointmentsRes.count || 0,
        pendingPayments,
        totalRevenue,
        upcomingAppointments: upcomingRes.data || [],
        recentPatients: recentPatientsRes.data || [],
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (timeString: string) => {
    return timeString.slice(0, 5);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome to Hospital Management System</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Patients</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalPatients}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Today's Appointments</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stats.todayAppointments}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Calendar className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Payments</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                ${stats.pendingPayments.toFixed(0)}
              </p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <DollarSign className="w-8 h-8 text-orange-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                ${stats.totalRevenue.toFixed(0)}
              </p>
            </div>
            <div className="bg-teal-100 p-3 rounded-lg">
              <Activity className="w-8 h-8 text-teal-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Upcoming Appointments">
          <div className="space-y-3">
            {stats.upcomingAppointments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No upcoming appointments</p>
            ) : (
              stats.upcomingAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {appointment.patients?.full_name}
                    </p>
                    <p className="text-sm text-gray-600">
                      Dr. {appointment.doctors?.profiles?.full_name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {formatDate(appointment.appointment_date)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatTime(appointment.appointment_time)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card title="Recent Patients">
          <div className="space-y-3">
            {stats.recentPatients.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No patients registered yet</p>
            ) : (
              stats.recentPatients.map((patient) => (
                <div
                  key={patient.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{patient.full_name}</p>
                    <p className="text-sm text-gray-600">{patient.phone}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">
                      {formatDate(patient.created_at)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
