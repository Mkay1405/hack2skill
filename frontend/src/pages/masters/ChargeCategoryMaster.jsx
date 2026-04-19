import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save } from 'lucide-react';

const ChargeCategoryMaster = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [societies, setSocieties] = useState([]);

  const [formData, setFormData] = useState({
    society_id: '',
    name: '',
    code: '',
    description: ''
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const socRes = await axios.get('/api/data/societies');
        setSocieties(socRes.data);
        if (socRes.data.length > 0 && !isEditMode) {
          setFormData(prev => ({ ...prev, society_id: socRes.data[0].id }));
        }

        if (isEditMode) {
          const res = await axios.get(`/api/data/charge_categories/${id}`);
          setFormData({
            society_id: res.data.society_id,
            name: res.data.name,
            code: res.data.code,
            description: res.data.description || ''
          });
        }
      } catch(err) {
        setError('Failed to fetch data');
      } finally {
        setFetchLoading(false);
      }
    };
    fetchData();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEditMode) {
         await axios.put(`/api/data/charge_categories/${id}`, formData);
      } else {
         await axios.post('/api/data/charge_categories', formData);
      }
      navigate('/masters/charge_categories');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <div className="text-center mt-10">Loading...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in-up">
      <div className="flex items-center space-x-4">
        <Link to="/masters/charge_categories" className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{isEditMode ? 'Edit Component' : 'Add Component'}</h1>
          <p className="text-sm text-gray-500">Define a bill line item component.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">Society</label>
            <select name="society_id" required value={formData.society_id} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-3 border">
              <option value="">Select Society</option>
              {societies.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-3 border" placeholder="e.g. Water Charges" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Unique Code</label>
              <input type="text" name="code" required value={formData.code} onChange={handleChange} className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-3 border" placeholder="WTR_CHG" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows="3" className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm p-3 border" placeholder="Information about this charge type"></textarea>
          </div>

          <div className="pt-5 flex justify-end">
            <Link to="/masters/charge_categories" className="bg-white py-3 px-5 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 mr-3">Cancel</Link>
            <button type="submit" disabled={loading} className="inline-flex justify-center py-3 px-6 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50">
              <Save className="mr-2 h-4 w-4" /> Save Component
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChargeCategoryMaster;
