import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Save } from 'lucide-react';

const MemberForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [societies, setSocieties] = useState([]);
  const [flats, setFlats] = useState([]);
  const [filteredFlats, setFilteredFlats] = useState([]);

  const [formData, setFormData] = useState({
    society_id: '',
    flat_id: '',
    full_name: '',
    email: '',
    phone: '',
    pan_number: '',
    aadhaar_last4: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  useEffect(() => {
    if (formData.society_id) {
      const f = flats.filter(flat => flat.society_id === formData.society_id);
      setFilteredFlats(f);
    } else {
      setFilteredFlats([]);
    }
  }, [formData.society_id, flats]);

  const fetchData = async () => {
    try {
      const [socRes, flatRes] = await Promise.all([
        axios.get('/api/data/societies'),
        axios.get('/api/data/flats')
      ]);
      setSocieties(socRes.data);
      setFlats(flatRes.data);
      
      let defaultSoc = '';
      if (socRes.data.length > 0) defaultSoc = socRes.data[0].id;

      if (isEditMode) {
        const response = await axios.get(`/api/members/${id}`);
        // ensure nulls are empty strings
        const data = response.data;
        const d = {};
        for(const k in data) d[k] = data[k] || '';
        setFormData(d);
      } else {
        setFormData(prev => ({ ...prev, society_id: defaultSoc }));
      }
    } catch (err) {
      setError('Failed to load required data');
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

    // Remove empty flat_id if not selected to avoid syntax errors
    const submitData = { ...formData };
    if (!submitData.flat_id) delete submitData.flat_id;

    try {
      if (isEditMode) {
        await axios.put(`/api/members/${id}`, submitData);
      } else {
        await axios.post('/api/members', submitData);
      }
      navigate('/members');
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      <div className="flex items-center space-x-4">
        <Link to="/members" className="p-2 rounded-full hover:bg-gray-100 text-gray-500 transition-colors">
          <ArrowLeft className="h-6 w-6" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {isEditMode ? 'Edit Member' : 'Add New Member'}
          </h1>
          <p className="text-sm text-gray-500">
            {isEditMode ? 'Update the details for this resident.' : 'Fill in the details to register a new resident.'}
          </p>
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
              <label htmlFor="society_id" className="block text-sm font-medium text-gray-700">Society</label>
              <div className="mt-1">
                <select name="society_id" value={formData.society_id} onChange={handleChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-4 py-3 border transition-colors outline-none bg-white">
                  <option value="">Select a Society</option>
                  {societies.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="flat_id" className="block text-sm font-medium text-gray-700">Flat (Optional)</label>
              <div className="mt-1">
                <select name="flat_id" value={formData.flat_id || ''} onChange={handleChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-4 py-3 border transition-colors outline-none bg-white">
                  <option value="">None (Unassigned)</option>
                  {filteredFlats.map(f => <option key={f.id} value={f.id}>{f.wing_name ? `${f.wing_name} - ` : ''}{f.flat_number}</option>)}
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">Full Name *</label>
              <div className="mt-1">
                <input type="text" name="full_name" required value={formData.full_name || ''} onChange={handleChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-4 py-3 border outline-none" placeholder="John Doe" />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
              <div className="mt-1">
                <input id="email" name="email" type="email" value={formData.email || ''} onChange={handleChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-4 py-3 border outline-none" placeholder="john@example.com" />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone Number</label>
              <div className="mt-1">
                <input type="text" name="phone" id="phone" value={formData.phone || ''} onChange={handleChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-4 py-3 border outline-none" placeholder="+91..." />
              </div>
            </div>

            <div>
              <label htmlFor="pan_number" className="block text-sm font-medium text-gray-700">PAN Number</label>
              <div className="mt-1">
                <input type="text" name="pan_number" value={formData.pan_number || ''} onChange={handleChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-4 py-3 border outline-none uppercase" placeholder="ABCDE1234F" />
              </div>
            </div>

            <div>
              <label htmlFor="aadhaar_last4" className="block text-sm font-medium text-gray-700">Aadhaar Last 4</label>
              <div className="mt-1">
                <input type="text" name="aadhaar_last4" maxLength={4} value={formData.aadhaar_last4 || ''} onChange={handleChange} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-4 py-3 border outline-none" placeholder="1234" />
              </div>
            </div>
            
          </div>

          <div className="pt-5 flex justify-end">
            <Link to="/members" className="bg-white py-3 px-5 border border-gray-300 rounded-xl shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all mr-3">
              Cancel
            </Link>
            <button type="submit" disabled={loading} className="inline-flex items-center justify-center py-3 px-6 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <><Save className="mr-2 h-4 w-4" />{isEditMode ? 'Save Changes' : 'Add Member'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MemberForm;
