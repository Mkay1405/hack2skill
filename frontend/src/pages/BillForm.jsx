import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save } from 'lucide-react';

const BillForm = () => {
  const navigate = useNavigate();
  const [flats, setFlats] = useState([]);
  const [periods, setPeriods] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [formData, setFormData] = useState({
    billing_period_id: '',
    flat_id: '',
    notes: ''
  });
  
  // Custom manual inputs for arrears and interest
  const [arrearsAmount, setArrearsAmount] = useState('0');
  const [interestAmount, setInterestAmount] = useState('0');
  
  // Dynamic line items based on categories
  const [lineItems, setLineItems] = useState({});
  const [flatDetails, setFlatDetails] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [flatsRes, periodsRes, catsRes] = await Promise.all([
        axios.get('/api/data/flats'),
        axios.get('/api/data/billing_periods'),
        axios.get('/api/data/charge_categories')
      ]);
      setFlats(flatsRes.data);
      setPeriods(periodsRes.data);
      setCategories(catsRes.data);
      
      // Initialize Line Items dictionary
      const initialLineItems = {};
      catsRes.data.forEach(cat => { initialLineItems[cat.id] = '0'; });
      setLineItems(initialLineItems);
      
      let defaultFlat = flatsRes.data.length > 0 ? flatsRes.data[0].id : '';
      let defaultPeriod = periodsRes.data.length > 0 ? periodsRes.data[0].id : '';
      
      setFormData(prev => ({ ...prev, flat_id: defaultFlat, billing_period_id: defaultPeriod }));
    } catch (err) {
      setError('Failed to load required data (Flats / Periods / Categories)');
    }
  };

  // Fetch outstanding when flat changes
  useEffect(() => {
    if (formData.flat_id) {
      const flatObj = flats.find(f => f.id === formData.flat_id);
      setFlatDetails(flatObj || null);
      
      axios.get(`/api/bills/outstanding/${formData.flat_id}`)
        .then(res => {
           setArrearsAmount(res.data.total_outstanding || '0');
        })
        .catch(err => {
           console.error("Outstanding fetch failed", err);
           setArrearsAmount('0');
        });
    }
  }, [formData.flat_id, flats]);

  const handleLineItemChange = (catId, val) => {
    setLineItems(prev => ({ ...prev, [catId]: val }));
  };

  const currentTotal = useMemo(() => {
    let total = parseFloat(arrearsAmount || 0) + parseFloat(interestAmount || 0);
    Object.values(lineItems).forEach(val => {
      total += parseFloat(val || 0);
    });
    return total;
  }, [arrearsAmount, interestAmount, lineItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);

    const formattedLineItems = Object.keys(lineItems).map(catId => ({
       charge_category_id: catId,
       amount: lineItems[catId]
    })).filter(item => parseFloat(item.amount) > 0);

    const payload = {
       billing_period_id: formData.billing_period_id,
       flat_id: formData.flat_id,
       arrears_amount: arrearsAmount,
       interest_amount: interestAmount,
       other_adjustments: 0,
       notes: formData.notes,
       line_items: formattedLineItems
    };

    try {
      await axios.post('/api/bills', payload);
      navigate('/bills');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while generating the bill.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in-up pb-10">
      <div className="flex items-center space-x-4">
        <Link to="/bills" className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Generate Comprehensive Bill</h1>
          <p className="text-sm text-gray-500">Assign charges directly to line items using Master Categories.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit}>
          
          <div className="p-8 border-b border-gray-100 space-y-6 bg-gray-50/50">
             {error && <div className="text-sm text-red-700 bg-red-50 p-4 border border-red-500 rounded-lg">{error}</div>}
             
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700">Billing Period *</label>
                  <select name="billing_period_id" required value={formData.billing_period_id} onChange={(e) => setFormData({...formData, billing_period_id: e.target.value})} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 p-3 border bg-white">
                    <option value="">Select a Period</option>
                    {periods.map(p => <option key={p.id} value={p.id}>{p.period_month} / {p.period_year}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700">Flat/Unit *</label>
                  <select name="flat_id" required value={formData.flat_id} onChange={(e) => setFormData({...formData, flat_id: e.target.value})} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 p-3 border bg-white">
                    <option value="">Select a Flat</option>
                    {flats.map(f => <option key={f.id} value={f.id}>{f.wing_name ? f.wing_name+' - ':''}{f.flat_number}</option>)}
                  </select>
                  {flatDetails && (
                    <div className="text-xs text-gray-500 mt-2 ml-1">
                      <span className="font-medium text-gray-700">Area:</span> {flatDetails.area_sqft || 'N/A'} Sq.Ft
                    </div>
                  )}
                </div>
             </div>
          </div>

          <div className="p-8 space-y-8">
            <div>
               <h3 className="text-lg font-bold text-gray-800 border-b border-gray-200 pb-2 mb-4">Current Bill Charges</h3>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 {categories.map((cat) => (
                    <div key={cat.id}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{cat.name}</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">₹</div>
                        <input type="number" step="0.01" value={lineItems[cat.id] || ''} onChange={(e) => handleLineItemChange(cat.id, e.target.value)} className="block w-full pl-8 rounded-lg border-gray-300 shadow-sm focus:border-blue-500 p-2.5 border" placeholder="0.00" />
                      </div>
                    </div>
                 ))}
               </div>
            </div>

            <div>
               <h3 className="text-lg font-bold text-gray-800 border-b border-gray-200 pb-2 mb-4">Arrears & Adjustments</h3>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Previous Arrears (Auto-fetched)</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-red-500">₹</div>
                      <input type="number" step="0.01" value={arrearsAmount} onChange={(e) => setArrearsAmount(e.target.value)} className="block w-full pl-8 font-semibold text-red-600 rounded-lg border-red-300 bg-red-50 shadow-sm focus:border-red-500 p-2.5 border" />
                    </div>
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Late Payment Interest</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">₹</div>
                      <input type="number" step="0.01" value={interestAmount} onChange={(e) => setInterestAmount(e.target.value)} className="block w-full pl-8 rounded-lg border-gray-300 shadow-sm focus:border-orange-500 p-2.5 border" />
                    </div>
                 </div>
                 <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Internal Notes / Adjustment Reason</label>
                    <textarea value={formData.notes} onChange={(e) => setFormData({...formData, notes: e.target.value})} className="block w-full rounded-lg border-gray-300 shadow-sm p-3 border" rows="2" placeholder="Note on wavers or adjustments..."></textarea>
                 </div>
               </div>
            </div>
          </div>

          <div className="bg-gray-50 p-6 flex flex-col sm:flex-row items-center justify-between border-t border-gray-100">
             <div>
                <span className="block text-sm text-gray-500 uppercase tracking-widest font-semibold">Grand Total</span>
                <span className="text-3xl font-bold text-gray-900">₹{currentTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
             </div>
             <div className="mt-4 sm:mt-0 flex space-x-3 w-full sm:w-auto">
                <Link to="/bills" className="flex-1 sm:flex-none justify-center px-6 py-3 border border-gray-300 shadow-sm text-sm font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 transition-colors">Cancel</Link>
                <button type="submit" disabled={loading} className="flex-1 sm:flex-none justify-center inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-xl shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none transition-all disabled:opacity-50">
                  {loading ? 'Processing...' : <><Save className="mr-2 h-4 w-4" /> Issue Bill</>}
                </button>
             </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default BillForm;
