import { useState, useEffect } from 'react';

interface RoomConfig {
  adults: number;
  children: number;
  infants: number;
}

interface RateSource {
  id: string;
  sourceType: 'Excel' | 'Supplier' | 'Portal Link' | 'API' | 'Google Sheet' | 'PDF' | 'System';
  rate: number;
  td: number;
  surcharge: number;
  roomType: string;
  mealPlan: string;
  validFrom: string;
  validTo: string;
  isBestPrice: boolean;
}

interface ChildPolicy {
  freeAge: number;
  extraBedCharge: number;
  withBedSharing: number;
  withoutBedSharing: number;
}

const RateManagementHotel = ({ onBack }: { onBack: () => void }) => {
  const [tab, setTab] = useState<'upload' | 'inbuilt'>('upload');
  const [selectedSource, setSelectedSource] = useState<'excel' | 'api' | 'google' | 'pdf' | 'system'>('excel');
  const [hotelSearch, setHotelSearch] = useState('');

  // Room Configuration
  const [roomType, setRoomType] = useState('Standard');
  const [mealPlan, setMealPlan] = useState('BB');
  const [rooms, setRooms] = useState(1);
  const [nights, setNights] = useState(3);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);
  const [selectedHotel, setSelectedHotel] = useState('');

  // Rate Comparison
  const [rates, setRates] = useState<RateSource[]>([]);
  const [bestRate, setBestRate] = useState<RateSource | null>(null);
  const [includeTD, setIncludeTD] = useState(false);
  const [childAge, setChildAge] = useState(5);

  // Child Policy
  const [childPolicy, setChildPolicy] = useState<ChildPolicy>({
    freeAge: 5,
    extraBedCharge: 120,
    withBedSharing: 100,
    withoutBedSharing: 200
  });

  // Sample rates for demo
  const sampleRates: RateSource[] = [
    {
      id: '1',
      sourceType: 'Excel',
      rate: 350,
      td: 15,
      surcharge: 10,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    },
    {
      id: '2',
      sourceType: 'Supplier',
      rate: 330,
      td: 12,
      surcharge: 8,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: true
    },
    {
      id: '3',
      sourceType: 'Portal Link',
      rate: 370,
      td: 18,
      surcharge: 12,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    },
    {
      id: '4',
      sourceType: 'API',
      rate: 340,
      td: 14,
      surcharge: 9,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    },
    {
      id: '5',
      sourceType: 'Google Sheet',
      rate: 345,
      td: 13,
      surcharge: 8,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    }
  ];

  const sampleHotels = [
    'Atlantis The Palm',
    'Burj Al Arab',
    'Jumeirah Beach Hotel',
    'Address Downtown',
    'Atlantis The Royal',
    'Armani Hotel Dubai'
  ];

  // Calculate child cost based on policy
  const calculateChildCost = (age: number): { cost: number; policy: string } => {
    if (age <= childPolicy.freeAge) {
      return { cost: 0, policy: 'FREE' };
    } else if (age <= childPolicy.freeAge + 5) {
      return { cost: childPolicy.extraBedCharge, policy: `Extra Bed (${childPolicy.extraBedCharge} AED)` };
    } else {
      return { cost: childPolicy.withoutBedSharing, policy: `Without Bed (${childPolicy.withoutBedSharing} AED)` };
    }
  };

  const childCosts = calculateChildCost(childAge);
  const totalChildCost = children * childCosts.cost;

  // Calculate final total
  const baseNightlyRate = bestRate ? bestRate.rate : 0;
  const baseTotal = baseNightlyRate * nights * rooms;

  // Optional TD and Surcharge
  const tdAmount = includeTD && bestRate ? bestRate.td : 0;
  const totalTD = tdAmount * nights * rooms;
  const surchargeAmount = bestRate ? bestRate.surcharge : 0;
  const totalSurcharge = surchargeAmount * rooms;

  const grandTotal = baseTotal + totalTD + totalSurcharge + totalChildCost;

  useEffect(() => {
    setRates(sampleRates);
    const best = sampleRates.reduce((min, r) => 
      r.rate < min.rate ? r : min
    );
    setBestRate(best);
  }, []);

  const handleCompareRates = () => {
    if (!selectedHotel) {
      alert('Please select a hotel first');
      return;
    }

    // Simulate rate fetching from all sources
    setRates(sampleRates);
    const best = sampleRates.reduce((min, r) => 
      r.rate < min.rate ? r : min
    );
    setBestRate(best);
  };

  const handleAddToQuote = () => {
    if (!bestRate) {
      alert('Please compare rates and select a hotel first');
      return;
    }

    const quoteData = {
      service: 'HOTEL',
      hotel: selectedHotel,
      roomType,
      mealPlan,
      rooms,
      nights,
      adults,
      children,
      infants: 0,
      bestRate: bestRate.rate,
      source: bestRate.sourceType,
      includeTD,
      childPolicy: childCosts,
      childAge,
      totalCost: grandTotal,
      breakdown: {
        baseTotal,
        totalTD,
        totalSurcharge,
        totalChildCost,
        grandTotal
      }
    };

    // Save to session storage
    sessionStorage.setItem('quoteItem_hotel', JSON.stringify(quoteData));
    
    // Show confirmation
    alert(`✅ ${selectedHotel} added to quote!\n\nTotal: ${grandTotal} AED\n\nSent to quotation engine.`);
  };

  const handleUploadRate = (source: string) => {
    alert(`Upload ${source} rate file functionality would be implemented here.\nSupports:\n- .xlsx, .xls files\n- .pdf files\n- URL for API/Google Sheet\n- System built-in table`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="p-3 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
            >
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">✅ HOTEL RATE MANAGEMENT</h1>
              <p className="text-slate-500">Upload, Compare & Select Best Rates</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🏨</span>
          </div>
        </div>

        {/* Rate Upload Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-sm">1</span>
            Rate Upload Options
          </h2>
          
          {/* Upload Options */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
            <button 
              onClick={() => {
                setSelectedSource('excel');
                handleUploadRate('Excel');
              }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                selectedSource === 'excel' 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
              <span className="text-sm font-medium text-slate-700">Excel Sheet</span>
            </button>

            <button 
              onClick={() => {
                setSelectedSource('api');
                handleUploadRate('API');
              }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                selectedSource === 'api' 
                  ? 'border-purple-500 bg-purple-50' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🔌</span>
              </div>
              <span className="text-sm font-medium text-slate-700">API</span>
            </button>

            <button 
              onClick={() => {
                setSelectedSource('google');
                handleUploadRate('Google Sheet');
              }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                selectedSource === 'google' 
                  ? 'border-yellow-500 bg-yellow-50' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📋</span>
              </div>
              <span className="text-sm font-medium text-slate-700">Google Sheet</span>
            </button>

            <button 
              onClick={() => {
                setSelectedSource('pdf');
                handleUploadRate('PDF');
              }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                selectedSource === 'pdf' 
                  ? 'border-red-500 bg-red-50' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📄</span>
              </div>
              <span className="text-sm font-medium text-slate-700">PDF</span>
            </button>

            <button 
              onClick={() => {
                setSelectedSource('system');
                setTab('inbuilt');
              }}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                selectedSource === 'system' 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📝</span>
              </div>
              <span className="text-sm font-medium text-slate-700">System</span>
            </button>
          </div>

          {/* Error Display - Only show when no source selected */}
          {/* {selectedSource === 'excel' && (
            <div className="text-center text-slate-400">
              <p>Click above to upload Excel rate sheet</p>
            </div>
          )} */}
        </div>

        {/* System Built-in Spreadsheet Section */}
        {tab === 'inbuilt' && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span className="text-xl">📝</span>
              System Built-in Rate Editor
            </h2>
            
            {/* Rate Entry Table */}
            <div className="overflow-x-auto border rounded-xl">
              <table className="w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-3 text-left font-semibold">Hotel Name</th>
                    <th className="p-3 text-left font-semibold">Room Type</th>
                    <th className="p-3 text-left font-semibold">Meal Plan</th>
                    <th className="p-3 text-left font-semibold">Rate (AED)</th>
                    <th className="p-3 text-left font-semibold">TD</th>
                    <th className="p-3 text-left font-semibold">Surcharge</th>
                    <th className="p-3 text-left font-semibold">Valid From</th>
                    <th className="p-3 text-left font-semibold">Valid To</th>
                    <th className="p-3 text-left font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="p-2"><input type="text" className="w-full p-2 border rounded" placeholder="Enter hotel" /></td>
                    <td className="p-2">
                      <select className="w-full p-2 border rounded">
                        <option>Standard</option>
                        <option>Deluxe</option>
                        <option>Suite</option>
                        <option>Family Room</option>
                      </select>
                    </td>
                    <td className="p-2">
                      <select className="w-full p-2 border rounded">
                        <option>BB</option>
                        <option>HB</option>
                        <option>FB</option>
                        <option>AI</option>
                      </select>
                    </td>
                    <td className="p-2"><input type="number" className="w-full p-2 border rounded" placeholder="0" /></td>
                    <td className="p-2"><input type="number" className="w-full p-2 border rounded" placeholder="0" /></td>
                    <td className="p-2"><input type="number" className="w-full p-2 border rounded" placeholder="0" /></td>
                    <td className="p-2"><input type="date" className="w-full p-2 border rounded" /></td>
                    <td className="p-2"><input type="date" className="w-full p-2 border rounded" /></td>
                    <td className="p-2">
                      <button className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600">Add</button>
                    </td>
                  </tr>
                  {/* Sample data */}
                  <tr className="border-t bg-slate-50">
                    <td className="p-2">Atlantis The Palm</td>
                    <td className="p-2">Standard</td>
                    <td className="p-2">BB</td>
                    <td className="p-2 font-semibold">350</td>
                    <td className="p-2">15</td>
                    <td className="p-2">10</td>
                    <td className="p-2">2024-01-01</td>
                    <td className="p-2">2024-12-31</td>
                    <td className="p-2">
                      <button className="px-2 py-1 bg-red-500 text-white rounded text-xs">Delete</button>
                    </td>
                  </tr>
                  <tr className="border-t bg-slate-50">
                    <td className="p-2">Burj Al Arab</td>
                    <td className="p-2">Deluxe</td>
                    <td className="p-2">HB</td>
                    <td className="p-2 font-semibold">500</td>
                    <td className="p-2">20</td>
                    <td className="p-2">15</td>
                    <td className="p-2">2024-01-01</td>
                    <td className="p-2">2024-12-31</td>
                    <td className="p-2">
                      <button className="px-2 py-1 bg-red-500 text-white rounded text-xs">Delete</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Hotel Selection */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-sm">2</span>
            Select Hotel & Get Rates
          </h2>
          
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-600 mb-2">Search Hotel</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={hotelSearch}
                  onChange={(e) => setHotelSearch(e.target.value)}
                  className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  placeholder="Type to search hotels..."
                />
                {hotelSearch && (
                  <div className="absolute top-full left-0 right-0 bg-white border rounded-xl shadow-lg mt-1 z-10">
                    {sampleHotels.filter(h => h.toLowerCase().includes(hotelSearch.toLowerCase())).map(hotel => (
                      <button
                        key={hotel}
                        onClick={() => {
                          setSelectedHotel(hotel);
                          setHotelSearch('');
                          handleCompareRates();
                        }}
                        className="w-full p-3 text-left hover:bg-slate-50 border-b last:border-0"
                      >
                        {hotel}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-slate-600 mb-2">Selected Hotel</label>
              <input 
                type="text" 
                value={selectedHotel}
                readOnly
                className="w-full p-3 bg-slate-100 border-2 border-slate-200 rounded-xl font-semibold text-slate-800"
                placeholder="No hotel selected"
              />
            </div>
          </div>

          <button 
            onClick={handleCompareRates}
            className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Get All Rates & Compare
          </button>
        </div>

        {/* Rate Comparison Table */}
        {rates.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-sm">3</span>
              Rate Comparison - {selectedHotel}
            </h2>

            {/* Rate Comparison Table */}
            <div className="overflow-x-auto border rounded-xl mb-4">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-800 to-slate-700 text-white">
                  <tr>
                    <th className="p-4 text-left">Source</th>
                    <th className="p-4 text-center">Rate</th>
                    <th className="p-4 text-center">TD</th>
                    <th className="p-4 text-center">Surcharge</th>
                    <th className="p-4 text-center">Room Type</th>
                    <th className="p-4 text-center">Meal Plan</th>
                    <th className="p-4 text-center">Valid Period</th>
                  </tr>
                </thead>
                <tbody>
                  {rates.map((rate) => (
                    <tr 
                      key={rate.id} 
                      className={`border-b ${rate.isBestPrice ? 'bg-green-50' : 'hover:bg-slate-50'}`}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {rate.sourceType === 'Excel' && <span>📊</span>}
                          {rate.sourceType === 'Supplier' && <span>🏢</span>}
                          {rate.sourceType === 'Portal Link' && <span>🔗</span>}
                          {rate.sourceType === 'API' && <span>🔌</span>}
                          {rate.sourceType === 'Google Sheet' && <span>📋</span>}
                          {rate.sourceType === 'PDF' && <span>📄</span>}
                          {rate.sourceType === 'System' && <span>📝</span>}
                          <span className="font-semibold">{rate.sourceType}</span>
                          {rate.isBestPrice && (
                            <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full">
                              ⭐ BEST
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-center font-bold text-lg text-slate-800">
                        {rate.rate} AED
                      </td>
                      <td className="p-4 text-center text-slate-600">{rate.td} AED</td>
                      <td className="p-4 text-center text-slate-600">{rate.surcharge} AED</td>
                      <td className="p-4 text-center">
                        <span className="px-3 py-1 bg-slate-100 rounded-full text-sm">{rate.roomType}</span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">{rate.mealPlan}</span>
                      </td>
                      <td className="p-4 text-center text-sm text-slate-600">
                        {rate.validFrom} to {rate.validTo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Final Selected Rate */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-green-100 text-sm mb-1">Final Shown Price</div>
                  <div className="text-3xl font-bold">
                    {includeTD && bestRate ? bestRate.rate + bestRate.td : (bestRate ? bestRate.rate : 0)} AED
                    <span className="text-lg font-normal ml-2">
                      {includeTD ? '(Includes TD)' : '(Excludes TD, Optional)'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={includeTD}
                      onChange={(e) => setIncludeTD(e.target.checked)}
                      className="w-5 h-5 rounded"
                    />
                    <span className="font-medium">Include TD</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Room Configuration */}
        {bestRate && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-sm">4</span>
              Room Configuration
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Room Type</label>
                <select 
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                >
                  <option>Standard</option>
                  <option>Deluxe</option>
                  <option>Suite</option>
                  <option>Family Room</option>
                  <option>Presidential Suite</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Meal Plan</label>
                <select 
                  value={mealPlan}
                  onChange={(e) => setMealPlan(e.target.value)}
                  className="w-full p-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                >
                  <option value="BB">BB (Breakfast)</option>
                  <option value="HB">HB (Half Board)</option>
                  <option value="FB">FB (Full Board)</option>
                  <option value="AI">AI (All Inclusive)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Rooms</label>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setRooms(Math.max(1, rooms - 1))}
                    className="w-10 h-10 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-bold text-xl">{rooms}</span>
                  <button 
                    onClick={() => setRooms(rooms + 1)}
                    className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Nights</label>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setNights(Math.max(1, nights - 1))}
                    className="w-10 h-10 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-bold text-xl">{nights}</span>
                  <button 
                    onClick={() => setNights(nights + 1)}
                    className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Adults</label>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setAdults(Math.max(1, adults - 1))}
                    className="w-10 h-10 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-bold text-xl">{adults}</span>
                  <button 
                    onClick={() => setAdults(adults + 1)}
                    className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Children</label>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setChildren(Math.max(0, children - 1))}
                    className="w-10 h-10 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-bold text-xl">{children}</span>
                  <button 
                    onClick={() => setChildren(children + 1)}
                    className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Child Age Input */}
            {children > 0 && (
              <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <label className="block text-sm font-medium text-amber-800 mb-2">
                  Child Age (for policy calculation)
                </label>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    value={childAge}
                    onChange={(e) => setChildAge(parseInt(e.target.value) || 0)}
                    className="w-32 p-3 border-2 border-amber-300 rounded-xl focus:border-amber-500 outline-none"
                    min="0"
                    max="18"
                  />
                  <span className="p-3 text-amber-700 font-medium">
                    years old
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Price Calculation */}
        {bestRate && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-sm">5</span>
              Price Calculation
            </h2>

            {/* Room Config Summary */}
            <div className="bg-slate-50 rounded-xl p-4 mb-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">Room Type:</span>
                  <span className="font-semibold ml-2">{roomType}</span>
                </div>
                <div>
                  <span className="text-slate-500">Meal Plan:</span>
                  <span className="font-semibold ml-2">{mealPlan}</span>
                </div>
                <div>
                  <span className="text-slate-500">Rooms:</span>
                  <span className="font-semibold ml-2">{rooms}</span>
                </div>
                <div>
                  <span className="text-slate-500">Nights:</span>
                  <span className="font-semibold ml-2">{nights}</span>
                </div>
              </div>
            </div>

            {/* Calculation Details */}
            <div className="space-y-4 mb-4">
              <div className="flex justify-between items-center py-3 border-b border-slate-200">
                <span className="text-slate-600">Base Rate (per night)</span>
                <span className="font-bold text-slate-800">{bestRate.rate} AED</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-slate-200">
                <span className="text-slate-600">{bestRate.rate} × {nights} nights × {rooms} room(s)</span>
                <span className="font-bold text-slate-800">{baseTotal} AED</span>
              </div>
              
              {includeTD && (
                <div className="flex justify-between items-center py-3 border-b border-slate-200">
                  <span className="text-slate-600">TD ({tdAmount} × {nights} × {rooms})</span>
                  <span className="font-bold text-slate-800">{totalTD} AED</span>
                </div>
              )}
              
              <div className="flex justify-between items-center py-3 border-b border-slate-200">
                <span className="text-slate-600">Surcharge ({surchargeAmount} × {rooms})</span>
                <span className="font-bold text-slate-800">{totalSurcharge} AED</span>
              </div>

              {children > 0 && (
                <div className="flex justify-between items-center py-3 border-b border-slate-200">
                  <span className="text-slate-600">
                    Children ({children} × {childAge} yrs - {childCosts.policy})
                  </span>
                  <span className="font-bold text-slate-800">{totalChildCost} AED</span>
                </div>
              )}
            </div>

            {/* Total */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-blue-200 mb-2">GRAND TOTAL</div>
                  <div className="text-4xl font-bold">{grandTotal} AED</div>
                </div>
                <div className="text-right">
                  <div className="text-blue-200 text-sm">Rate Source</div>
                  <div className="text-xl font-semibold">{bestRate.sourceType}</div>
                  {bestRate.isBestPrice && (
                    <div className="mt-2 px-3 py-1 bg-green-400 text-green-900 rounded-full text-sm font-semibold">
                      ⭐ BEST PRICE
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Child Policy Section */}
        {bestRate && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <span className="text-xl">🧒</span>
              Child Policy Logic (Auto-Handle)
            </h2>

            {/* Child Policy Rules */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="text-green-700 font-semibold mb-2">✓ Child Free Age</div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-green-800">{childPolicy.freeAge}</span>
                  <span className="text-green-600">years old & below</span>
                </div>
                <div className="text-green-600 text-sm mt-1">Stay for FREE</div>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="text-amber-700 font-semibold mb-2">+ Extra Bed</div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-amber-800">{childPolicy.extraBedCharge}</span>
                  <span className="text-amber-600">AED</span>
                </div>
                <div className="text-amber-600 text-sm mt-1">
                  {childPolicy.freeAge + 1}-{childPolicy.freeAge + 5} years
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="text-blue-700 font-semibold mb-2">👥 Sharing Rules</div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-blue-800">{childPolicy.withBedSharing}</span>
                  <span className="text-blue-600">AED</span>
                </div>
                <div className="text-blue-600 text-sm mt-1">Without bed sharing</div>
              </div>
            </div>

            {/* Current Child Calculation */}
            {children > 0 && (
              <div className="bg-slate-100 rounded-xl p-4">
                <div className="text-slate-700 font-semibold mb-3">Current Child Calculation:</div>
                <div className="flex items-center justify-between bg-white rounded-lg p-4">
                  <div>
                    <div className="text-slate-600">Child Age:</div>
                    <div className="font-bold text-2xl text-slate-800">{childAge} years</div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-600">Applied Policy:</div>
                    <div className={`font-bold text-xl ${childCosts.cost === 0 ? 'text-green-600' : 'text-amber-600'}`}>
                      {childCosts.policy}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-slate-600">Cost:</div>
                    <div className="font-bold text-2xl text-slate-800">{childCosts.cost} AED</div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-slate-600">Total for {children} child(ren):</span>
                  <span className="text-xl font-bold text-slate-800">{totalChildCost} AED</span>
                </div>
              </div>
            )}

            {/* Edit Policy Button */}
            <button className="mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm">
              ✏️ Edit Child Policy Rules
            </button>
          </div>
        )}

        {/* Add to Quote Button */}
        {bestRate && (
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">✅</span>
                </div>
                <div>
                  <div className="font-semibold text-slate-800">Ready to Add to Quote</div>
                  <div className="text-slate-500 text-sm">
                    {selectedHotel} • {rooms} room(s) • {nights} night(s) • {adults + children} pax
                  </div>
                </div>
              </div>

              <button 
                onClick={handleAddToQuote}
                className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-lg rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                ✅ ADD HOTEL TO QUOTE
              </button>
            </div>

            {/* Quote Status */}
            <div className="mt-4 p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Once clicked: Saved in session → Sent to quotation engine</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RateManagementHotel;