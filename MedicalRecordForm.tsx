import { useState, useEffect, FormEvent } from 'react';
import { MedicalRecord, Patient, Doctor, supabase } from '../../lib/supabase';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Plus, Trash2 } from 'lucide-react';

interface MedicalRecordFormProps {
  medicalRecord?: MedicalRecord;
  onSuccess: () => void;
  onCancel: () => void;
}

export function MedicalRecordForm({ medicalRecord, onSuccess, onCancel }: MedicalRecordFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [prescriptions, setPrescriptions] = useState<any[]>(
    medicalRecord?.prescriptions || [{ medicine: '', dosage: '', frequency: '', duration: '' }]
  );
  const [labResults, setLabResults] = useState<any[]>(
    medicalRecord?.lab_results || [{ test: '', result: '', unit: '' }]
  );

  useEffect(() => {
    loadFormData();
  }, []);

  const loadFormData = async () => {
    try {
      const [patientsRes, doctorsRes] = await Promise.all([
        supabase.from('patients').select('*').order('full_name'),
        supabase.from('doctors').select('*, profiles(*)').eq('status', 'active'),
      ]);

      if (patientsRes.error) throw patientsRes.error;
      if (doctorsRes.error) throw doctorsRes.error;

      setPatients(patientsRes.data || []);
      setDoctors(doctorsRes.data || []);
    } catch (error) {
      console.error('Error loading form data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const addPrescription = () => {
    setPrescriptions([...prescriptions, { medicine: '', dosage: '', frequency: '', duration: '' }]);
  };

  const removePrescription = (index: number) => {
    if (prescriptions.length > 1) {
      setPrescriptions(prescriptions.filter((_, i) => i !== index));
    }
  };

  const updatePrescription = (index: number, field: string, value: string) => {
    const newPrescriptions = [...prescriptions];
    newPrescriptions[index] = { ...newPrescriptions[index], [field]: value };
    setPrescriptions(newPrescriptions);
  };

  const addLabResult = () => {
    setLabResults([...labResults, { test: '', result: '', unit: '' }]);
  };

  const removeLabResult = (index: number) => {
    if (labResults.length > 1) {
      setLabResults(labResults.filter((_, i) => i !== index));
    }
  };

  const updateLabResult = (index: number, field: string, value: string) => {
    const newLabResults = [...labResults];
    newLabResults[index] = { ...newLabResults[index], [field]: value };
    setLabResults(newLabResults);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const data = {
      patient_id: formData.get('patient_id') as string,
      doctor_id: formData.get('doctor_id') as string,
      diagnosis: formData.get('diagnosis') as string,
      symptoms: formData.get('symptoms') as string || null,
      prescriptions: prescriptions.filter(p => p.medicine),
      lab_results: labResults.filter(l => l.test),
      notes: formData.get('notes') as string || null,
      record_date: formData.get('record_date') as string,
    };

    try {
      if (medicalRecord) {
        const { error: updateError } = await supabase
          .from('medical_records')
          .update(data)
          .eq('id', medicalRecord.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('medical_records')
          .insert([data]);

        if (insertError) throw insertError;
      }

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          name="patient_id"
          label="Patient"
          defaultValue={medicalRecord?.patient_id}
          options={[
            { value: '', label: 'Select a patient' },
            ...patients.map((p) => ({ value: p.id, label: p.full_name })),
          ]}
          required
          disabled={!!medicalRecord}
        />

        <Select
          name="doctor_id"
          label="Doctor"
          defaultValue={medicalRecord?.doctor_id}
          options={[
            { value: '', label: 'Select a doctor' },
            ...doctors.map((d) => ({
              value: d.id,
              label: `${d.profiles?.full_name} - ${d.specialization}`,
            })),
          ]}
          required
          disabled={!!medicalRecord}
        />

        <Input
          name="record_date"
          label="Record Date"
          type="date"
          defaultValue={medicalRecord?.record_date || new Date().toISOString().split('T')[0]}
          required
        />
      </div>

      <Input
        name="diagnosis"
        label="Diagnosis"
        defaultValue={medicalRecord?.diagnosis || ''}
        required
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Symptoms</label>
        <textarea
          name="symptoms"
          defaultValue={medicalRecord?.symptoms || ''}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Patient symptoms"
        />
      </div>

      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-lg font-semibold text-gray-900">Prescriptions</h4>
          <Button type="button" size="sm" onClick={addPrescription}>
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>

        <div className="space-y-2">
          {prescriptions.map((prescription, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={prescription.medicine}
                onChange={(e) => updatePrescription(index, 'medicine', e.target.value)}
                placeholder="Medicine"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={prescription.dosage}
                onChange={(e) => updatePrescription(index, 'dosage', e.target.value)}
                placeholder="Dosage"
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={prescription.frequency}
                onChange={(e) => updatePrescription(index, 'frequency', e.target.value)}
                placeholder="Frequency"
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={prescription.duration}
                onChange={(e) => updatePrescription(index, 'duration', e.target.value)}
                placeholder="Duration"
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => removePrescription(index)}
                className="p-2 text-red-600 hover:text-red-800 disabled:opacity-50"
                disabled={prescriptions.length === 1}
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-lg font-semibold text-gray-900">Lab Results</h4>
          <Button type="button" size="sm" onClick={addLabResult}>
            <Plus className="w-4 h-4 mr-1" />
            Add
          </Button>
        </div>

        <div className="space-y-2">
          {labResults.map((lab, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={lab.test}
                onChange={(e) => updateLabResult(index, 'test', e.target.value)}
                placeholder="Test Name"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={lab.result}
                onChange={(e) => updateLabResult(index, 'result', e.target.value)}
                placeholder="Result"
                className="w-40 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={lab.unit}
                onChange={(e) => updateLabResult(index, 'unit', e.target.value)}
                placeholder="Unit"
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => removeLabResult(index)}
                className="p-2 text-red-600 hover:text-red-800 disabled:opacity-50"
                disabled={labResults.length === 1}
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
        <textarea
          name="notes"
          defaultValue={medicalRecord?.notes || ''}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Additional observations or instructions"
        />
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : medicalRecord ? 'Update Record' : 'Create Record'}
        </Button>
      </div>
    </form>
  );
}
