import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, LayoutGrid, Home as HomeIcon, CalendarDays, FileSpreadsheet } from 'lucide-react';

const MasterData = () => {
  const cards = [
    {
      title: 'Societies',
      description: 'Manage Society profiles and registration details.',
      icon: Building2,
      to: '/masters/societies',
      color: 'blue'
    },
    {
      title: 'Wings / Blocks',
      description: 'Add wings or blocks belonging to a society.',
      icon: LayoutGrid,
      to: '/masters/wings',
      color: 'indigo'
    },
    {
      title: 'Flats',
      description: 'Register flats, areas, and parking info to wings.',
      icon: HomeIcon,
      to: '/masters/flats',
      color: 'purple'
    },
    {
      title: 'Billing Periods',
      description: 'Define invoicing periods, due dates, and late fees.',
      icon: CalendarDays,
      to: '/masters/periods',
      color: 'teal'
    },
    {
      title: 'Charge Components',
      description: 'Add and define bill components like Water, Sinking Fund, etc.',
      icon: FileSpreadsheet,
      to: '/masters/charge_categories',
      color: 'orange'
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Master Data Management</h1>
        <p className="mt-1 text-sm text-gray-500">Configure core structural data required for the billing system.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {cards.map((card, idx) => (
          <Link
            key={idx}
            to={card.to}
            className="group relative bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all transform hover:-translate-y-1 overflow-hidden"
          >
            <div className={`absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-${card.color}-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500 ease-in-out pointer-events-none`}></div>
            
            <div className="relative flex items-center mb-4">
              <div className={`p-3 rounded-xl bg-${card.color}-100 text-${card.color}-600 mr-4`}>
                <card.icon className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">{card.title}</h2>
            </div>
            <p className="relative text-gray-600">
              {card.description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MasterData;
