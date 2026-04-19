import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const PeriodsList = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get('/api/data/billing_periods');
      setData(response.data);
    } catch (error) { console.error('Error fetching data:', error); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this billing period?')) {
      try {
        await axios.delete(`/api/data/billing_periods/${id}`);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.error || 'Error deleting record.');
      }
    }
  };

  if (loading) return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex justify-between flex-wrap gap-4 items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Billing Periods</h1>
          <p className="mt-1 text-sm text-gray-500">Manage invoicing windows and due dates.</p>
        </div>
        <Link to="/masters/periods/new" className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-all">
          <Plus className="mr-2 h-4 w-4" /> Add Period
        </Link>
      </div>

      <div className="bg-white shadow-sm rounded-2xl overflow-hidden border border-gray-100">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Period Month/Year</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Due Date</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Late Fee Date</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.length === 0 ? (
              <tr><td colSpan="4" className="px-6 py-12 text-center text-gray-500">No billing periods configured.</td></tr>
            ) : data.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                  {item.period_month} / {item.period_year}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                  {new Date(item.due_date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                  {new Date(item.late_fee_date).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Link to={`/masters/periods/edit/${item.id}`} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors inline-block mr-2"><Edit2 className="h-4 w-4" /></Link>
                  <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors inline-block"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default PeriodsList;
