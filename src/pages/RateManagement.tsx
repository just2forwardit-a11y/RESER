import { useState, useEffect } from 'react';
import { customServicesStore, CustomService as StoreCustomService } from '../services/customServicesStore';
import {
   Hotel,
   Plane,
   TicketIcon,
   Shield,
   Umbrella,
   Car,
   Ticket,
   Plus,
   X,
   Edit2,
   Trash2,
   Check,
   Lock,
   Star,
   Package,
   Globe,
   Map,
   Coffee,
   Ship,
   Camera,
   Music,
   Utensils,
   Bus,
   Bike,
   ShoppingBag,
   Waves,
   Sun,
   ArrowLeftRight,
 } from 'lucide-react';
import { rateService } from '../services/rateService';
import CustomServiceRateManagement from '../components/CustomServiceRateManagement';
import HotelRateManagement from './HotelRateManagement';
import AirportTransferRateManagement from './AirportTransferRateManagement';
import AttractionsRateManagement from './AttractionsRateManagement';
import VisaRateManagement from './VisaRateManagement';
import OktbRateManagement from './OktbRateManagement';
import TransfersOnlyRateManagement from './TransfersOnlyRateManagement';
import TicketsOnlyRateManagement from './TicketsOnlyRateManagement';
import InterHotelRateManagement from './InterHotelRateManagement';

interface ServiceWidget {
  id: string;
  name: string;
  icon: any;
  color: string;
  bgGradient: string;
  rates: any[];
  isCustom?: boolean;
  description?: string;
}

type CustomService = StoreCustomService;

const iconOptions = [
  { name: 'Package', icon: Package },
  { name: 'Globe', icon: Globe },
  { name: 'Map', icon: Map },
  { name: 'Coffee', icon: Coffee },
  { name: 'Ship', icon: Ship },
  { name: 'Camera', icon: Camera },
  { name: 'Music', icon: Music },
  { name: 'Utensils', icon: Utensils },
  { name: 'Bus', icon: Bus },
  { name: 'Bike', icon: Bike },
  { name: 'ShoppingBag', icon: ShoppingBag },
  { name: 'Waves', icon: Waves },
  { name: 'Sun', icon: Sun },
  { name: 'Star', icon: Star },
  { name: 'Hotel', icon: Hotel },
  { name: 'Plane', icon: Plane },
  { name: 'Car', icon: Car },
  { name: 'Shield', icon: Shield },
  { name: 'Umbrella', icon: Umbrella },
  { name: 'Ticket', icon: Ticket },
];

const colorOptions = [
  { name: 'Blue', value: 'blue', gradient: 'from-blue-500 to-blue-700', bg: 'bg-blue-500' },
  { name: 'Purple', value: 'purple', gradient: 'from-purple-500 to-purple-700', bg: 'bg-purple-500' },
  { name: 'Green', value: 'green', gradient: 'from-green-500 to-green-700', bg: 'bg-green-500' },
  { name: 'Red', value: 'red', gradient: 'from-red-500 to-red-700', bg: 'bg-red-500' },
  { name: 'Orange', value: 'orange', gradient: 'from-orange-500 to-orange-700', bg: 'bg-orange-500' },
  { name: 'Pink', value: 'pink', gradient: 'from-pink-500 to-pink-700', bg: 'bg-pink-500' },
  { name: 'Teal', value: 'teal', gradient: 'from-teal-500 to-teal-700', bg: 'bg-teal-500' },
  { name: 'Indigo', value: 'indigo', gradient: 'from-indigo-500 to-indigo-700', bg: 'bg-indigo-500' },
  { name: 'Yellow', value: 'yellow', gradient: 'from-yellow-500 to-yellow-600', bg: 'bg-yellow-500' },
  { name: 'Cyan', value: 'cyan', gradient: 'from-cyan-500 to-cyan-700', bg: 'bg-cyan-500' },
  { name: 'Rose', value: 'rose', gradient: 'from-rose-500 to-rose-700', bg: 'bg-rose-500' },
  { name: 'Sky', value: 'sky', gradient: 'from-sky-500 to-sky-700', bg: 'bg-sky-500' },
];

const serviceComponents: Record<string, React.FC> = {
  hotel: HotelRateManagement,
  airportTransfer: AirportTransferRateManagement,
  attractions: AttractionsRateManagement,
  visa: VisaRateManagement,
  oktb: OktbRateManagement,
  transfersOnly: TransfersOnlyRateManagement,
  ticketsOnly: TicketsOnlyRateManagement,
  interHotel: InterHotelRateManagement,
};

const defaultServices: ServiceWidget[] = [
  { id: 'hotel', name: 'HOTEL', icon: Hotel, color: 'bg-blue-500', bgGradient: 'from-blue-500 to-blue-700', rates: [], description: 'Hotel rates & room types' },
  { id: 'interHotel', name: 'INTER HOTEL', icon: ArrowLeftRight, color: 'bg-teal-500', bgGradient: 'from-teal-500 to-cyan-600', rates: [], description: 'Inter-hotel transfer rates' },
  { id: 'airportTransfer', name: 'AIRPORT TRANSFER', icon: Plane, color: 'bg-sky-500', bgGradient: 'from-sky-500 to-sky-700', rates: [], description: 'Airport pickup & drop-off' },
  { id: 'attractions', name: 'ATTRACTIONS', icon: TicketIcon, color: 'bg-purple-500', bgGradient: 'from-purple-500 to-purple-700', rates: [], description: 'Sightseeing & activities' },
  { id: 'visa', name: 'VISA', icon: Shield, color: 'bg-green-500', bgGradient: 'from-green-500 to-green-700', rates: [], description: 'Visa processing rates' },
  { id: 'oktb', name: 'OKTB', icon: Umbrella, color: 'bg-orange-500', bgGradient: 'from-orange-500 to-orange-700', rates: [], description: 'OKTB permits & packages' },
  { id: 'transfersOnly', name: 'TRANSFERS - ONLY', icon: Car, color: 'bg-red-500', bgGradient: 'from-red-500 to-red-700', rates: [], description: 'Local transfer rates' },
  { id: 'ticketsOnly', name: 'TICKETS - ONLY', icon: Ticket, color: 'bg-pink-500', bgGradient: 'from-pink-500 to-pink-700', rates: [], description: 'Event & attraction tickets' },
];



interface RateManagementProps {
  user?: any;
}

const RateManagement = ({ user }: RateManagementProps = {}) => {
  const rates = rateService.getRates();
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState<CustomService | null>(null);

  // Load from central store — never auto-deletes
  const [customServices, setCustomServices] = useState<CustomService[]>([]);

  // Subscribe to store changes (cross-tab + same-tab)
  useEffect(() => {
    const unsubscribe = customServicesStore.subscribe((updated) => {
      setCustomServices([...updated]);
    });
    return unsubscribe;
  }, []);

  // Add New Service Form State
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceIcon, setNewServiceIcon] = useState('Package');
  const [newServiceColor, setNewServiceColor] = useState('blue');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [addSuccess, setAddSuccess] = useState(false);

  const handleAddService = async () => {
    if (!newServiceName.trim()) return;
    await customServicesStore.add({
      id: `custom_${Date.now()}`,
      name: newServiceName.trim().toUpperCase(),
      icon: newServiceIcon,
      color: newServiceColor,
      description: newServiceDesc.trim() || `${newServiceName} rates management`,
      created_by: user?.email || 'unknown',
    });
    setAddSuccess(true);
    setTimeout(() => {
      setAddSuccess(false);
      setShowAddModal(false);
      setNewServiceName('');
      setNewServiceIcon('Package');
      setNewServiceColor('blue');
      setNewServiceDesc('');
    }, 1200);
  };

  const isAdmin = user?.role === 'admin';

  const handleDeleteService = (id: string) => {
    if (!isAdmin) {
      alert('⛔ Only Admin can delete custom services.\n\nPlease contact your system administrator.');
      setShowDeleteConfirm(null);
      return;
    }
    customServicesStore.delete(id).catch(() => {});
    setShowDeleteConfirm(null);
  };

  const handleEditService = () => {
    if (!showEditModal) return;
    customServicesStore.update(showEditModal.id, showEditModal).catch(() => {});
    setShowEditModal(null);
  };

  // Build all services (default + custom)
  const allServices: ServiceWidget[] = [
    ...defaultServices.map(s => ({
      ...s,
      rates: s.id === 'hotel' ? rates.hotel :
        s.id === 'airportTransfer' ? rates.airportTransfer :
        s.id === 'attractions' ? rates.attractions :
        s.id === 'visa' ? rates.visa :
        s.id === 'oktb' ? rates.oktb :
        s.id === 'transfersOnly' ? rates.transfersOnly :
        rates.ticketsOnly,
    })),
    ...customServices.map(cs => {
      const iconObj = iconOptions.find(i => i.name === cs.icon) || iconOptions[0];
      const colorObj = colorOptions.find(c => c.value === cs.color) || colorOptions[0];
      return {
        id: cs.id,
        name: cs.name,
        icon: iconObj.icon,
        color: colorObj.bg,
        bgGradient: colorObj.gradient,
        rates: [],
        isCustom: true,
        description: cs.description,
      };
    }),
  ];

  // Selected service view
  if (selectedService) {
    const service = allServices.find(s => s.id === selectedService);
    const ServiceComponent = serviceComponents[selectedService];
    const customService = customServices.find(s => s.id === selectedService);

    return (
      <div className="flex flex-col h-full">
        <div className="px-4 py-3 bg-white border-b flex items-center justify-between">
          <button
            onClick={() => setSelectedService(null)}
            className="flex items-center text-gray-600 hover:text-blue-600 font-medium text-sm gap-1 transition-colors"
          >
            ← Back to Services
          </button>
          {service && (
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${service.color}`}></span>
              <span className="font-semibold text-gray-700 text-sm">{service.name}</span>
            </div>
          )}
        </div>
        <div className="flex-1 overflow-auto">
          {ServiceComponent ? (
            <ServiceComponent />
          ) : customService ? (
            <CustomServiceRateManagement
              name={customService.name}
              icon={customService.icon}
              color={customService.color}
            />
          ) : null}
        </div>
      </div>
    );
  }

  const selectedColorObj = colorOptions.find(c => c.value === newServiceColor) || colorOptions[0];
  const selectedIconObj = iconOptions.find(i => i.name === newServiceIcon) || iconOptions[0];

  return (
    <div className="p-6 min-h-screen bg-gray-50">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Rate Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage rates for all services</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold px-5 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-0.5"
        >
          <Plus size={20} />
          Add New Service
        </button>
      </div>

      {/* Default Services Grid */}
      <div className="mb-4">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Default Services</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {defaultServices.map((service) => {
            const rateCount = service.id === 'hotel' ? rates.hotel.length :
              service.id === 'airportTransfer' ? rates.airportTransfer.length :
              service.id === 'attractions' ? rates.attractions.length :
              service.id === 'visa' ? rates.visa.length :
              service.id === 'oktb' ? rates.oktb.length :
              service.id === 'transfersOnly' ? rates.transfersOnly.length :
              rates.ticketsOnly.length;

            return (
              <button
                key={service.id}
                onClick={() => setSelectedService(service.id)}
                className={`bg-gradient-to-br ${service.bgGradient} hover:opacity-95 transition-all duration-200 
                            p-6 rounded-2xl text-white shadow-lg hover:shadow-xl 
                            transform hover:-translate-y-1 cursor-pointer text-left group`}
              >
                <div className="flex flex-col items-center gap-3">
                  <span className="text-2xl">✅</span>
                  <service.icon size={44} className="opacity-90 group-hover:scale-110 transition-transform" />
                  <h3 className="text-base font-bold uppercase text-center leading-tight">{service.name}</h3>
                  <p className="text-white/70 text-xs text-center">{service.description}</p>
                  <div className="mt-1 bg-white/20 px-3 py-1 rounded-full text-xs font-medium">
                    {rateCount} rates
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Services Grid */}
      {customServices.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Custom Services</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {customServices.map((cs) => {
              const iconObj = iconOptions.find(i => i.name === cs.icon) || iconOptions[0];
              const colorObj = colorOptions.find(c => c.value === cs.color) || colorOptions[0];
              const IconComp = iconObj.icon;

              return (
                <div key={cs.id} className="relative group">
                  <button
                    onClick={() => setSelectedService(cs.id)}
                    className={`w-full bg-gradient-to-br ${colorObj.gradient} hover:opacity-95 transition-all duration-200 
                                p-6 rounded-2xl text-white shadow-lg hover:shadow-xl 
                                transform hover:-translate-y-1 cursor-pointer text-left`}
                  >
                    <div className="flex flex-col items-center gap-3">
                      <span className="text-2xl">✅</span>
                      <IconComp size={44} className="opacity-90" />
                      <h3 className="text-base font-bold uppercase text-center leading-tight">{cs.name}</h3>
                      <p className="text-white/70 text-xs text-center">{cs.description}</p>
                      <div className="mt-1 bg-white/20 px-3 py-1 rounded-full text-xs font-medium">
                        Custom Service
                      </div>
                    </div>
                  </button>

                  {/* Edit / Delete Buttons */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); setShowEditModal({ ...cs }); }}
                      className="w-7 h-7 bg-white/90 hover:bg-white rounded-lg flex items-center justify-center shadow"
                      title="Edit"
                    >
                      <Edit2 size={12} className="text-gray-700" />
                    </button>
                    {isAdmin ? (
                      <button
                        onClick={(e) => { e.stopPropagation(); setShowDeleteConfirm(cs.id); }}
                        className="w-7 h-7 bg-white/90 hover:bg-red-50 rounded-lg flex items-center justify-center shadow"
                        title="Delete (Admin Only)"
                      >
                        <Trash2 size={12} className="text-red-600" />
                      </button>
                    ) : (
                      <div
                        className="w-7 h-7 bg-white/90 rounded-lg flex items-center justify-center shadow cursor-not-allowed"
                        title="⛔ Only Admin can delete services"
                      >
                        <Lock size={12} className="text-gray-400" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add New Service Card (always visible at bottom) */}
      <div className="mt-6">
        <button
          onClick={() => setShowAddModal(true)}
          className="w-full sm:w-auto min-w-[200px] border-2 border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50 
                     transition-all duration-200 p-6 rounded-2xl text-gray-400 hover:text-blue-500 
                     flex flex-col items-center gap-2 cursor-pointer group"
        >
          <div className="w-12 h-12 rounded-full border-2 border-dashed border-current flex items-center justify-center group-hover:border-blue-400 transition-colors">
            <Plus size={24} />
          </div>
          <span className="text-sm font-semibold uppercase tracking-wide">Add New Service</span>
          <span className="text-xs text-gray-400">For future use</span>
        </button>
      </div>

      {/* ─── ADD NEW SERVICE MODAL ─── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-xl font-bold text-gray-800">Add New Service</h2>
                <p className="text-sm text-gray-500 mt-0.5">Create a custom rate management service</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Preview */}
              <div className="flex justify-center">
                <div className={`bg-gradient-to-br ${selectedColorObj.gradient} p-5 rounded-2xl text-white flex flex-col items-center gap-2 w-36 shadow-lg`}>
                  <span className="text-xl">✅</span>
                  <selectedIconObj.icon size={36} />
                  <span className="text-xs font-bold uppercase text-center leading-tight">
                    {newServiceName || 'SERVICE NAME'}
                  </span>
                </div>
              </div>

              {/* Service Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Service Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  value={newServiceName}
                  onChange={e => setNewServiceName(e.target.value)}
                  placeholder="e.g. Cruise Packages, Desert Safari..."
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  value={newServiceDesc}
                  onChange={e => setNewServiceDesc(e.target.value)}
                  placeholder="e.g. Cruise rates and packages"
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Icon Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Select Icon</label>
                <div className="grid grid-cols-7 gap-2">
                  {iconOptions.map((opt) => (
                    <button
                      key={opt.name}
                      onClick={() => setNewServiceIcon(opt.name)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border-2 ${
                        newServiceIcon === opt.name
                          ? 'border-blue-500 bg-blue-50 text-blue-600'
                          : 'border-gray-200 hover:border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                      title={opt.name}
                    >
                      <opt.icon size={18} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Select Color</label>
                <div className="grid grid-cols-6 gap-2">
                  {colorOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setNewServiceColor(opt.value)}
                      className={`w-10 h-10 rounded-xl ${opt.bg} flex items-center justify-center transition-all border-2 ${
                        newServiceColor === opt.value ? 'border-gray-800 scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                      }`}
                      title={opt.name}
                    >
                      {newServiceColor === opt.value && <Check size={16} className="text-white" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 font-medium text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddService}
                disabled={!newServiceName.trim()}
                className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
                  addSuccess
                    ? 'bg-green-500 text-white'
                    : newServiceName.trim()
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {addSuccess ? (
                  <><Check size={16} /> Added Successfully!</>
                ) : (
                  <><Plus size={16} /> Add Service</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── EDIT SERVICE MODAL ─── */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800">Edit Service</h2>
              <button onClick={() => setShowEditModal(null)} className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center">
                <X size={18} className="text-gray-500" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              {/* Preview */}
              <div className="flex justify-center">
                {(() => {
                  const colorObj = colorOptions.find(c => c.value === showEditModal.color) || colorOptions[0];
                  const iconObj = iconOptions.find(i => i.name === showEditModal.icon) || iconOptions[0];
                  return (
                    <div className={`bg-gradient-to-br ${colorObj.gradient} p-5 rounded-2xl text-white flex flex-col items-center gap-2 w-36 shadow-lg`}>
                      <span className="text-xl">✅</span>
                      <iconObj.icon size={36} />
                      <span className="text-xs font-bold uppercase text-center leading-tight">{showEditModal.name || 'SERVICE'}</span>
                    </div>
                  );
                })()}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Service Name</label>
                <input
                  type="text"
                  value={showEditModal.name}
                  onChange={e => setShowEditModal({ ...showEditModal, name: e.target.value.toUpperCase() })}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  value={showEditModal.description}
                  onChange={e => setShowEditModal({ ...showEditModal, description: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Select Icon</label>
                <div className="grid grid-cols-7 gap-2">
                  {iconOptions.map((opt) => (
                    <button
                      key={opt.name}
                      onClick={() => setShowEditModal({ ...showEditModal, icon: opt.name })}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border-2 ${
                        showEditModal.icon === opt.name
                          ? 'border-blue-500 bg-blue-50 text-blue-600'
                          : 'border-gray-200 hover:border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <opt.icon size={18} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Select Color</label>
                <div className="grid grid-cols-6 gap-2">
                  {colorOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setShowEditModal({ ...showEditModal, color: opt.value })}
                      className={`w-10 h-10 rounded-xl ${opt.bg} flex items-center justify-center transition-all border-2 ${
                        showEditModal.color === opt.value ? 'border-gray-800 scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                      }`}
                    >
                      {showEditModal.color === opt.value && <Check size={16} className="text-white" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-6 border-t flex gap-3">
              <button onClick={() => setShowEditModal(null)} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 font-medium text-sm">Cancel</button>
              <button onClick={handleEditService} className="flex-1 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-semibold text-sm shadow-lg flex items-center justify-center gap-2">
                <Check size={16} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── DELETE CONFIRM MODAL ─── */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 size={24} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Delete Service?</h3>
                <p className="text-sm text-gray-500 mt-1">This will permanently remove the service widget. This action cannot be undone.</p>
              </div>
              <div className="flex gap-3 w-full">
                <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 font-medium text-sm">Cancel</button>
                <button onClick={() => handleDeleteService(showDeleteConfirm)} className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold text-sm">Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RateManagement;
