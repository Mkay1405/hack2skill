import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save } from 'lucide-react';

const FlatMaster = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [societies, setSocieties] = useState([]);
  const [wings, setWings] = useState([]);
  const [filteredWings, setFilteredWings] = useState([]);

  const [formData, setFormData] = useState({ society_id: '', wing_id: '', flat_number: '', area_sqft: '', parking_slots: '0' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      axios.get('/api/data/societies'),
      axios.get('/api/data/wings')
    ]).then(([socRes, wingRes]) => {
      setSocieties(socRes.data);
      setWings(wingRes.data);
      if (!isEditMode && socRes.data.length > 0) setFormData(prev => ({ ...prev, society_id: socRes.data[0].id }));
    });
    
    if (isEditMode) {
      axios.get(`/api/data/flats/${id}`).then(res => {
        const d = res.data;
        Object.keys(d).forEach(k => d[k] = d[k] || '');
        setFormData(d);
      }).catch(err => setError('Failed to load flat data.'));
    }
  }, [id, isEditMode]);

  useEffect(() => {
    if (formData.society_id) setFilteredWings(wings.filter(w => w.society_id === formData.society_id));
    else setFilteredWings([]);
  }, [formData.society_id, wings]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      const payload = { ...formData };
      if (!payload.wing_id) delete payload.wing_id;
      if (isEditMode) await axios.put(`/api/data/flats/${id}`, payload);
      else await axios.post('/api/data/flats', payload);
      navigate('/masters/flats');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while saving.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      <div className="flex items-center space-x-4">
        <Link to="/masters/flats" className="p-2 rounded-full hover:bg-gray-100 transition-colors">
          <ArrowLeft className="h-6 w-6 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{isEditMode ? 'Edit Flat' : 'Add Flat/Unit'}</h1>
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && <div className="text-sm text-red-700 bg-red-50 p-4 border border-red-500 rounded-lg">{error}</div>}
          <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Society *</label>
              <select name="society_id" required value={formData.society_id} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 p-2 border bg-white">
                <option value="">Select a Society</option>
                {societies.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Wing / Block (Optional)</label>
              <select name="wing_id" value={formData.wing_id || ''} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 p-2 border bg-white">
                <option value="">No Wing</option>
                {filteredWings.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Flat/Unit Number *</label>
              <input type="text" name="flat_number" required value={formData.flat_number} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2 border" placeholder="e.g. 101, B-405, Shop-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Area (Sq.Ft)</label>
              <input type="number" step="0.01" name="area_sqft" value={formData.area_sqft} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2 border" placeholder="e.g. 1250" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Parking Slots</label>
              <input type="number" name="parking_slots" value={formData.parking_slots} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-2 border" placeholder="e.g. 1" />
            </div>
          </div>
          <div className="pt-5 flex justify-end">
             <Link to="/masters/flats" className="bg-white py-2 px-5 border border-gray-300 rounded-lg shadow-sm font-medium text-gray-700 hover:bg-gray-50 mr-3">Cancel</Link>
             <button type="submit" disabled={loading} className="py-2 px-5 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 inline-flex items-center">
               {loading ? 'Saving...' : <><Save className="mr-2 h-4 w-4" /> Save</>}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default FlatMaster;
