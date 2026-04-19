import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save } from 'lucide-react';

const SocietyMaster = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    name: '', registration_no: '', address: '', city: '', state: 'Maharashtra', pincode: '', late_fee_rate: 18
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEditMode) {
      axios.get(`/api/data/societies/${id}`).then(res => {
        const d = res.data;
        Object.keys(d).forEach(k => d[k] = d[k] || '');
        setFormData(d);
      }).catch(err => setError('Failed to load society data.'));
    }
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      if (isEditMode) await axios.put(`/api/data/societies/${id}`, formData);
      else await axios.post('/api/data/societies', formData);
      navigate('/masters/societies');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while saving.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      <div className="flex items-center space-x-4">
        <Link to="/masters/societies" className="p-2 rounded-full hover:bg-gray-100 transition-colors">
          <ArrowLeft className="h-6 w-6 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{isEditMode ? 'Edit Society' : 'Add Society'}</h1>
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && <div className="text-sm text-red-700 bg-red-50 p-4 border border-red-500 rounded-lg">{error}</div>}
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Society Name *</label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Registration Status/No</label>
              <input type="text" name="registration_no" value={formData.registration_no} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Late Fee Interest % (Annually) *</label>
              <input type="number" step="0.01" name="late_fee_rate" required value={formData.late_fee_rate} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Address *</label>
              <input type="text" name="address" required value={formData.address} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">City *</label>
              <input type="text" name="city" required value={formData.city} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">State *</label>
              <input type="text" name="state" required value={formData.state} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Pincode *</label>
              <input type="text" name="pincode" required value={formData.pincode} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2 border" />
            </div>
          </div>
          <div className="pt-5 flex justify-end">
             <Link to="/masters/societies" className="bg-white py-2 px-5 border border-gray-300 rounded-lg shadow-sm font-medium text-gray-700 hover:bg-gray-50 mr-3">Cancel</Link>
             <button type="submit" disabled={loading} className="py-2 px-5 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 inline-flex items-center">
               {loading ? 'Saving...' : <><Save className="mr-2 h-4 w-4" /> Save</>}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default SocietyMaster;
