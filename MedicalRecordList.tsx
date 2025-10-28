import { useState, useEffect } from 'react';
import { Plus, FileText } from 'lucide-react';
import { MedicalRecord, supabase } from '../../lib/supabase';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../ui/Table';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { MedicalRecordForm } from './MedicalRecordForm';
import { Input } from '../ui/Input';

export function MedicalRecordList() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadRecords();
  }, []);

  useEffect(() => {
    filterRecords();
  }, [searchQuery, records]);

  const loadRecords = async () => {
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .select('*, patients(*), doctors(*, profiles(*))')
        .order('record_date', { ascending: false });

      if (error) throw error;
      setRecords(data || []);
    } catch (error) {
      console.error('Error loading medical records:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterRecords = () => {
    if (!searchQuery.trim()) {
      setFilteredRecords(records);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = records.filter(
      (record) =>
        record.patients?.full_name.toLowerCase().includes(query) ||
        record.diagnosis.toLowerCase().includes(query) ||
        record.doctors?.profiles?.full_name.toLowerCase().includes(query)
    );
    setFilteredRecords(filtered);
  };

  const handleAddSuccess = () => {
    setShowAddModal(false);
    loadRecords();
  };

  const handleViewDetails = (record: MedicalRecord) => {
    setSelectedRecord(record);
    setShowDetailsModal(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading medical records...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Input
          type="text"
          placeholder="Search by patient, doctor, or diagnosis..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md"
        />
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-5 h-5 mr-2" />
          Add Medical Record
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableHead>Date</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>Doctor</TableHead>
            <TableHead>Diagnosis</TableHead>
            <TableHead>Prescriptions</TableHead>
            <TableHead>Actions</TableHead>
          </TableHeader>
          <TableBody>
            {filteredRecords.length === 0 ? (
              <TableRow>
                <TableCell className="text-center text-gray-500" colspan={6}>
                  {searchQuery ? 'No records found matching your search' : 'No medical records yet'}
                </TableCell>
              </TableRow>
            ) : (
              filteredRecords.map((record) => (
                <TableRow key={record.id}>
                  <TableCell>{formatDate(record.record_date)}</TableCell>
                  <TableCell className="font-medium">{record.patients?.full_name}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{record.doctors?.profiles?.full_name}</span>
                      <span className="text-sm text-gray-500">{record.doctors?.specialization}</span>
                    </div>
                  </TableCell>
                  <TableCell>{record.diagnosis}</TableCell>
                  <TableCell>
                    {record.prescriptions && record.prescriptions.length > 0
                      ? `${record.prescriptions.length} item(s)`
                      : '-'}
                  </TableCell>
                  <TableCell>
                    <button
                      onClick={() => handleViewDetails(record)}
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                      title="View Details"
                    >
                      <FileText className="w-5 h-5" />
                    </button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Medical Record"
        size="xl"
      >
        <MedicalRecordForm
          onSuccess={handleAddSuccess}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showDetailsModal}
        onClose={() => {
          setShowDetailsModal(false);
          setSelectedRecord(null);
        }}
        title="Medical Record Details"
        size="lg"
      >
        {selectedRecord && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Patient</label>
                <p className="text-gray-900 mt-1">{selectedRecord.patients?.full_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Doctor</label>
                <p className="text-gray-900 mt-1">{selectedRecord.doctors?.profiles?.full_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Date</label>
                <p className="text-gray-900 mt-1">{formatDate(selectedRecord.record_date)}</p>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-500">Diagnosis</label>
              <p className="text-gray-900 mt-1">{selectedRecord.diagnosis}</p>
            </div>

            {selectedRecord.symptoms && (
              <div>
                <label className="text-sm font-medium text-gray-500">Symptoms</label>
                <p className="text-gray-900 mt-1">{selectedRecord.symptoms}</p>
              </div>
            )}

            {selectedRecord.prescriptions && selectedRecord.prescriptions.length > 0 && (
              <div>
                <label className="text-sm font-medium text-gray-500 mb-2 block">Prescriptions</label>
                <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                  {selectedRecord.prescriptions.map((p: any, i: number) => (
                    <div key={i} className="border-b border-gray-200 pb-2 last:border-b-0">
                      <p className="font-medium">{p.medicine}</p>
                      <p className="text-sm text-gray-600">
                        {p.dosage} - {p.frequency} - {p.duration}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedRecord.lab_results && selectedRecord.lab_results.length > 0 && (
              <div>
                <label className="text-sm font-medium text-gray-500 mb-2 block">Lab Results</label>
                <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                  {selectedRecord.lab_results.map((l: any, i: number) => (
                    <div key={i} className="flex justify-between border-b border-gray-200 pb-2 last:border-b-0">
                      <span className="font-medium">{l.test}</span>
                      <span className="text-gray-900">
                        {l.result} {l.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedRecord.notes && (
              <div>
                <label className="text-sm font-medium text-gray-500">Notes</label>
                <p className="text-gray-900 mt-1">{selectedRecord.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
