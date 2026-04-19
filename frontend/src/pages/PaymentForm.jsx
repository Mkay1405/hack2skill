import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, CheckCircle } from 'lucide-react';

const PaymentForm = () => {
  const navigate = useNavigate();
  const [flats, setFlats] = useState([]);
  const [bills, setBills] = useState([]);
  const [filteredBills, setFilteredBills] = useState([]);

  const [formData, setFormData] = useState({
    flat_id: '',
    bill_id: '',
    amount: '',
    mode: 'UPI'
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.flat_id) {
      // Filter to only show pending/partial bills for selected flat
      const fBills = bills.filter(b => b.flat_id === formData.flat_id && b.status !== 'paid');
      setFilteredBills(fBills);
      
      // Auto-select first bill if available
      if(fBills.length > 0 && !formData.bill_id) {
        setFormData(prev => ({ ...prev, bill_id: fBills[0].id }));
      }
    } else {
      setFilteredBills([]);
    }
  }, [formData.flat_id, bills]);

  useEffect(() => {
    if (formData.bill_id) {
      // Auto-fill amount based on required balance
      const b = bills.find(x => x.id === formData.bill_id);
      if (b && !formData.amount) {
        setFormData(prev => ({ ...prev, amount: parseFloat(b.balance_amount).toFixed(2) }));
      }
    }
  }, [formData.bill_id, bills]);

  const fetchData = async () => {
    try {
      const [flatsRes, billsRes] = await Promise.all([
        axios.get('/api/data/flats'),
        axios.get('/api/bills')
      ]);
      setFlats(flatsRes.data);
      setBills(billsRes.data);
      
      let defaultFlat = flatsRes.data.length > 0 ? flatsRes.data[0].id : '';
      setFormData(prev => ({ ...prev, flat_id: defaultFlat }));
    } catch (err) {
      setError('Failed to load flats or bills data');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await axios.post('/api/payments', formData);
      navigate('/payments');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while saving the payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      <div className="flex items-center space-x-4">
        <Link to="/payments" className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Record Receipt</h1>
          <p className="text-sm text-gray-500">Log a payment received against a flat/bill.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
            
            <div>
              <label htmlFor="flat_id" className="block text-sm font-medium text-gray-700">Flat</label>
              <div className="mt-1">
                <select
                  name="flat_id"
                  value={formData.flat_id}
                  onChange={handleChange}
                  required
                  className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-3 border transition-colors outline-none bg-white"
                >
                  <option value="">Select a Flat</option>
                  {flats.map(f => (
                    <option key={f.id} value={f.id}>{f.flat_number}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="bill_id" className="block text-sm font-medium text-gray-700">Allocate against Bill</label>
              <div className="mt-1">
                <select
                  name="bill_id"
                  value={formData.bill_id}
                  onChange={handleChange}
                  className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-3 border transition-colors outline-none bg-white"
                >
                  <option value="">Do not allocate (Advance)</option>
                  {filteredBills.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.bill_number} - Bal: ₹{parseFloat(b.balance_amount).toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="mode" className="block text-sm font-medium text-gray-700">Payment Mode</label>
              <div className="mt-1">
                <select
                  name="mode"
                  value={formData.mode}
                  onChange={handleChange}
                  required
                  className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-3 border transition-colors outline-none bg-white"
                >
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
                Amount Received (₹) <span className="text-red-500">*</span>
              </label>
              <div className="mt-1">
                <input
                  type="number"
                  step="0.01"
                  name="amount"
                  id="amount"
                  required
                  value={formData.amount}
                  onChange={handleChange}
                  className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm px-4 py-3 border transition-colors outline-none"
                  placeholder="5000"
                />
              </div>
            </div>

          </div>

          <div className="pt-5 flex justify-end">
            <Link
              to="/payments"
              className="bg-white py-3 px-5 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all mr-3"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center py-3 px-6 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Save Payment
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentForm;
