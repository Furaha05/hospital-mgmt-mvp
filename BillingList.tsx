import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Billing, supabase } from '../../lib/supabase';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../ui/Table';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export function BillingList() {
  const [billings, setBillings] = useState<Billing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBillings();
  }, []);

  const loadBillings = async () => {
    try {
      const { data, error } = await supabase
        .from('billing')
        .select('*, patients(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBillings(data || []);
    } catch (error) {
      console.error('Error loading billings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
      paid: 'success',
      partial: 'warning',
      pending: 'info',
      cancelled: 'danger',
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Billing</h1>
        <Button><Plus className="w-5 h-5 mr-2" />Create Invoice</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <Table>
          <TableHeader>
            <TableHead>Invoice #</TableHead>
            <TableHead>Patient</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Paid</TableHead>
            <TableHead>Status</TableHead>
          </TableHeader>
          <TableBody>
            {billings.length === 0 ? (
              <TableRow>
                <TableCell className="text-center text-gray-500" colspan={5}>
                  No billing records yet
                </TableCell>
              </TableRow>
            ) : (
              billings.map((billing) => (
                <TableRow key={billing.id}>
                  <TableCell className="font-medium">{billing.invoice_number}</TableCell>
                  <TableCell>{billing.patients?.full_name}</TableCell>
                  <TableCell>${billing.total_amount}</TableCell>
                  <TableCell className="text-green-600">${billing.amount_paid}</TableCell>
                  <TableCell>{getStatusBadge(billing.payment_status)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
