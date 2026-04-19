import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Members from './pages/Members';
import MemberForm from './pages/MemberForm';
import Bills from './pages/Bills';
import BillForm from './pages/BillForm';
import Payments from './pages/Payments';
import PaymentForm from './pages/PaymentForm';

import MasterData from './pages/MasterData';
import SocietiesList from './pages/masters/SocietiesList';
import SocietyMaster from './pages/masters/SocietyMaster';
import WingsList from './pages/masters/WingsList';
import WingMaster from './pages/masters/WingMaster';
import FlatsList from './pages/masters/FlatsList';
import FlatMaster from './pages/masters/FlatMaster';
import PeriodsList from './pages/masters/PeriodsList';
import PeriodMaster from './pages/masters/PeriodMaster';
import ChargeCategoriesList from './pages/masters/ChargeCategoriesList';
import ChargeCategoryMaster from './pages/masters/ChargeCategoryMaster';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={
            <div className="flex flex-col items-center justify-center h-64 text-center animate-fade-in-up">
              <h1 className="text-3xl font-bold text-gray-800 mb-4">Welcome to Harmony Society Dashboard</h1>
              <p className="text-gray-500 max-w-md">Manage society members, bills, and receipts effortlessly using the SGGV Database framework.</p>
            </div>
          } />
          
          <Route path="members" element={<Members />} />
          <Route path="members/new" element={<MemberForm />} />
          <Route path="members/edit/:id" element={<MemberForm />} />
          
          <Route path="bills" element={<Bills />} />
          <Route path="bills/new" element={<BillForm />} />
          
          <Route path="payments" element={<Payments />} />
          <Route path="payments/new" element={<PaymentForm />} />
          
          <Route path="masters" element={<MasterData />} />
          
          <Route path="masters/societies" element={<SocietiesList />} />
          <Route path="masters/societies/new" element={<SocietyMaster />} />
          <Route path="masters/societies/edit/:id" element={<SocietyMaster />} />
          
          <Route path="masters/wings" element={<WingsList />} />
          <Route path="masters/wings/new" element={<WingMaster />} />
          <Route path="masters/wings/edit/:id" element={<WingMaster />} />
          
          <Route path="masters/flats" element={<FlatsList />} />
          <Route path="masters/flats/new" element={<FlatMaster />} />
          <Route path="masters/flats/edit/:id" element={<FlatMaster />} />
          
          <Route path="masters/periods" element={<PeriodsList />} />
          <Route path="masters/periods/new" element={<PeriodMaster />} />
          <Route path="masters/periods/edit/:id" element={<PeriodMaster />} />
          
          <Route path="masters/charge_categories" element={<ChargeCategoriesList />} />
          <Route path="masters/charge_categories/new" element={<ChargeCategoryMaster />} />
          <Route path="masters/charge_categories/edit/:id" element={<ChargeCategoryMaster />} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
