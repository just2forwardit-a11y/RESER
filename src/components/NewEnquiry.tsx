import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Users, FileText, MapPin, Plane, Ticket, CreditCard, Building2, ArrowLeft, Plus, X, Car, Landmark, Hotel, CheckSquare, Square, Sparkles, Star, ChevronDown, ChevronUp } from 'lucide-react';

interface Destination {
  id: string;
  city: string;
  customCity?: string;
  hotel: string;
  category: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  rooms: number;
  roomType: string;
  mealPlan: string;
}

interface StarOption {
  category: string;
  hotels: {
    name: string;
    source: string;
    rate: number;
    mealPlan: string;
    roomType: string;
    isCheapest: boolean;
  }[];
  cheapestRate: number;
  cheapestHotel: string;
  cheapestSource: string;
  totalCost: number;
  nights: number;
  rooms: number;
}

const SERVICE_TYPES = [
  { id: 'HOTEL', name: 'HOTEL', icon: Hotel, description: 'Accommodation' },
  { id: 'AIRPORT_TRANSFER', name: 'AIRPORT TRANSFER', icon: Plane, description: 'Airport pick-up & drop-off' },
  { id: 'ATTRACTIONS', name: 'ATTRACTIONS', icon: Ticket, description: 'Sightseeing & activities' },
  { id: 'VISA', name: 'VISA', icon: Landmark, description: 'Tourist visa services' },
  { id: 'OKTB', name: 'OKTB', icon: MapPin, description: 'OKTB permits' },
  { id: 'TRANSFERS_ONLY', name: 'TRANSFERS - ONLY', icon: Car, description: 'Point-to-point transfers' },
  { id: 'TICKETS_ONLY', name: 'TICKETS - ONLY', icon: Ticket, description: 'Attraction & event tickets' },
];

// Hotel rates by star category with multiple sources
const HOTEL_RATES: Record<string, { name: string; city: string; category: string; area: string; roomType: string; mealPlan: string; single: number; double: number; triple: number; extraBed: number; childWithBed: number; childWithoutBed: number; source: string; priority: string }[]> = {
  Dubai: [
    // 3 Star Hotels
    { name: 'Citymax Bur Dubai', city: 'Dubai', category: '3', area: 'Bur Dubai', roomType: 'Standard', mealPlan: 'BB', single: 180, double: 220, triple: 300, extraBed: 80, childWithBed: 80, childWithoutBed: 0, source: 'Contract', priority: 'Preferred' },
    { name: 'Citymax Bur Dubai', city: 'Dubai', category: '3', area: 'Bur Dubai', roomType: 'Standard', mealPlan: 'BB', single: 195, double: 240, triple: 320, extraBed: 90, childWithBed: 90, childWithoutBed: 0, source: 'Supplier API', priority: 'Normal' },
    { name: 'Citymax Bur Dubai', city: 'Dubai', category: '3', area: 'Bur Dubai', roomType: 'Standard', mealPlan: 'BB', single: 200, double: 250, triple: 330, extraBed: 85, childWithBed: 85, childWithoutBed: 0, source: 'Excel Sheet', priority: 'Normal' },
    { name: 'Rove Marina', city: 'Dubai', category: '3', area: 'Marina', roomType: 'Standard', mealPlan: 'BB', single: 200, double: 250, triple: 330, extraBed: 90, childWithBed: 90, childWithoutBed: 0, source: 'Contract', priority: 'Normal' },
    { name: 'Rove Marina', city: 'Dubai', category: '3', area: 'Marina', roomType: 'Standard', mealPlan: 'BB', single: 210, double: 260, triple: 340, extraBed: 95, childWithBed: 95, childWithoutBed: 0, source: 'Google Sheet', priority: 'Normal' },
    { name: 'Rove Downtown', city: 'Dubai', category: '3', area: 'Downtown', roomType: 'Standard', mealPlan: 'BB', single: 210, double: 260, triple: 340, extraBed: 85, childWithBed: 85, childWithoutBed: 0, source: 'Excel Sheet', priority: 'Normal' },
    { name: 'Rove Downtown', city: 'Dubai', category: '3', area: 'Downtown', roomType: 'Standard', mealPlan: 'BB', single: 220, double: 270, triple: 350, extraBed: 90, childWithBed: 90, childWithoutBed: 0, source: 'Supplier API', priority: 'Normal' },
    // 4 Star Hotels
    { name: 'Novotel Al Barsha', city: 'Dubai', category: '4', area: 'Al Barsha', roomType: 'Standard', mealPlan: 'BB', single: 320, double: 380, triple: 480, extraBed: 120, childWithBed: 120, childWithoutBed: 0, source: 'Contract', priority: 'Preferred' },
    { name: 'Novotel Al Barsha', city: 'Dubai', category: '4', area: 'Al Barsha', roomType: 'Standard', mealPlan: 'BB', single: 340, double: 400, triple: 500, extraBed: 130, childWithBed: 130, childWithoutBed: 0, source: 'Excel Sheet', priority: 'Normal' },
    { name: 'Novotel Al Barsha', city: 'Dubai', category: '4', area: 'Al Barsha', roomType: 'Standard', mealPlan: 'BB', single: 350, double: 410, triple: 510, extraBed: 125, childWithBed: 125, childWithoutBed: 0, source: 'Google Sheet', priority: 'Normal' },
    { name: 'Hilton JBR', city: 'Dubai', category: '4', area: 'JBR', roomType: 'Standard', mealPlan: 'BB', single: 350, double: 420, triple: 520, extraBed: 130, childWithBed: 130, childWithoutBed: 0, source: 'Contract', priority: 'Normal' },
    { name: 'Hilton JBR', city: 'Dubai', category: '4', area: 'JBR', roomType: 'Standard', mealPlan: 'BB', single: 360, double: 430, triple: 540, extraBed: 140, childWithBed: 140, childWithoutBed: 0, source: 'Supplier API', priority: 'Normal' },
    { name: 'Crowne Plaza Marina', city: 'Dubai', category: '4', area: 'Marina', roomType: 'Standard', mealPlan: 'BB', single: 300, double: 350, triple: 450, extraBed: 110, childWithBed: 110, childWithoutBed: 0, source: 'Excel Sheet', priority: 'Normal' },
    { name: 'Crowne Plaza Marina', city: 'Dubai', category: '4', area: 'Marina', roomType: 'Standard', mealPlan: 'BB', single: 310, double: 360, triple: 460, extraBed: 115, childWithBed: 115, childWithoutBed: 0, source: 'Supplier API', priority: 'Normal' },
    // 5 Star Hotels
    { name: 'Atlantis The Palm', city: 'Dubai', category: '5', area: 'Palm Jumeirah', roomType: 'Standard', mealPlan: 'BB', single: 650, double: 750, triple: 950, extraBed: 200, childWithBed: 200, childWithoutBed: 0, source: 'Contract', priority: 'Preferred' },
    { name: 'Atlantis The Palm', city: 'Dubai', category: '5', area: 'Palm Jumeirah', roomType: 'Standard', mealPlan: 'BB', single: 680, double: 780, triple: 980, extraBed: 210, childWithBed: 210, childWithoutBed: 0, source: 'Supplier API', priority: 'Normal' },
    { name: 'Atlantis The Palm', city: 'Dubai', category: '5', area: 'Palm Jumeirah', roomType: 'Standard', mealPlan: 'BB', single: 700, double: 800, triple: 1000, extraBed: 220, childWithBed: 220, childWithoutBed: 0, source: 'Excel Sheet', priority: 'Normal' },
    { name: 'Burj Al Arab', city: 'Dubai', category: '5', area: 'Jumeirah', roomType: 'Suite', mealPlan: 'BB', single: 1200, double: 1400, triple: 1700, extraBed: 350, childWithBed: 350, childWithoutBed: 0, source: 'Contract', priority: 'Preferred' },
    { name: 'Burj Al Arab', city: 'Dubai', category: '5', area: 'Jumeirah', roomType: 'Suite', mealPlan: 'BB', single: 1250, double: 1450, triple: 1750, extraBed: 360, childWithBed: 360, childWithoutBed: 0, source: 'Supplier API', priority: 'Normal' },
    { name: 'Jumeirah Beach Hotel', city: 'Dubai', category: '5', area: 'Jumeirah', roomType: 'Standard', mealPlan: 'BB', single: 580, double: 680, triple: 880, extraBed: 180, childWithBed: 180, childWithoutBed: 0, source: 'Contract', priority: 'Normal' },
    { name: 'Jumeirah Beach Hotel', city: 'Dubai', category: '5', area: 'Jumeirah', roomType: 'Standard', mealPlan: 'BB', single: 600, double: 700, triple: 900, extraBed: 190, childWithBed: 190, childWithoutBed: 0, source: 'Google Sheet', priority: 'Normal' },
  ],
  'Abu Dhabi': [
    // 3 Star Hotels
    { name: 'Centro Capital', city: 'Abu Dhabi', category: '3', area: 'City Center', roomType: 'Standard', mealPlan: 'BB', single: 170, double: 210, triple: 290, extraBed: 75, childWithBed: 75, childWithoutBed: 0, source: 'Contract', priority: 'Normal' },
    { name: 'Centro Capital', city: 'Abu Dhabi', category: '3', area: 'City Center', roomType: 'Standard', mealPlan: 'BB', single: 180, double: 220, triple: 300, extraBed: 80, childWithBed: 80, childWithoutBed: 0, source: 'Excel Sheet', priority: 'Normal' },
    // 4 Star Hotels
    { name: 'Radisson Blu Yas Island', city: 'Abu Dhabi', category: '4', area: 'Yas Island', roomType: 'Standard', mealPlan: 'BB', single: 290, double: 350, triple: 440, extraBed: 110, childWithBed: 110, childWithoutBed: 0, source: 'Contract', priority: 'Normal' },
    { name: 'Radisson Blu Yas Island', city: 'Abu Dhabi', category: '4', area: 'Yas Island', roomType: 'Standard', mealPlan: 'BB', single: 310, double: 370, triple: 460, extraBed: 120, childWithBed: 120, childWithoutBed: 0, source: 'Google Sheet', priority: 'Normal' },
    // 5 Star Hotels
    { name: 'Emirates Palace', city: 'Abu Dhabi', category: '5', area: 'Corniche', roomType: 'Standard', mealPlan: 'BB', single: 750, double: 880, triple: 1100, extraBed: 250, childWithBed: 250, childWithoutBed: 0, source: 'Contract', priority: 'Preferred' },
    { name: 'Emirates Palace', city: 'Abu Dhabi', category: '5', area: 'Corniche', roomType: 'Standard', mealPlan: 'BB', single: 790, double: 920, triple: 1150, extraBed: 260, childWithBed: 260, childWithoutBed: 0, source: 'Supplier API', priority: 'Normal' },
    { name: 'Emirates Palace', city: 'Abu Dhabi', category: '5', area: 'Corniche', roomType: 'Standard', mealPlan: 'BB', single: 800, double: 950, triple: 1200, extraBed: 270, childWithBed: 270, childWithoutBed: 0, source: 'Excel Sheet', priority: 'Normal' },
  ],
};

const OTHER_SERVICE_RATES = {
  AIRPORT_TRANSFER: [
    { service: 'DXB Airport Pickup - Sedan', source: 'Contract', price: 120, supplier: 'Transfer Co A' },
    { service: 'DXB Airport Pickup - Sedan', source: 'Supplier API', price: 140, supplier: 'Transfer Co B' },
    { service: 'DXB Airport Pickup - Sedan', source: 'Excel Sheet', price: 135, supplier: 'Transfer Co C' },
    { service: 'DXB Airport Dropoff - Sedan', source: 'Contract', price: 120, supplier: 'Transfer Co A' },
    { service: 'DXB Airport Dropoff - Sedan', source: 'Supplier API', price: 130, supplier: 'Transfer Co B' },
  ],
  ATTRACTIONS: [
    { service: 'Burj Khalifa - At The Top', source: 'Contract', price: 149, supplier: 'Ticket Partner A' },
    { service: 'Burj Khalifa - At The Top', source: 'Supplier API', price: 165, supplier: 'Direct' },
    { service: 'Burj Khalifa - At The Top', source: 'Excel Sheet', price: 155, supplier: 'Ticket Partner B' },
    { service: 'Desert Safari', source: 'Contract', price: 79, supplier: 'Safari Co' },
    { service: 'Desert Safari', source: 'Supplier API', price: 95, supplier: 'Direct' },
    { service: 'Dubai Frame', source: 'Contract', price: 50, supplier: 'Ticket Partner A' },
    { service: 'Dubai Frame', source: 'Google Sheet', price: 55, supplier: 'Ticket Partner B' },
  ],
  VISA: [
    { service: '30 Days Tourist Visa', source: 'Contract', price: 280, supplier: 'Visa Services A' },
    { service: '30 Days Tourist Visa', source: 'Supplier API', price: 300, supplier: 'Govt Portal' },
    { service: '60 Days Tourist Visa', source: 'Contract', price: 450, supplier: 'Visa Services A' },
    { service: '90 Days Tourist Visa', source: 'Contract', price: 650, supplier: 'Visa Services A' },
  ],
  OKTB: [
    { service: 'OKTB Permit - Adult', source: 'Contract', price: 60, supplier: 'OKTB Services' },
    { service: 'OKTB Permit - Adult', source: 'Supplier API', price: 75, supplier: 'Direct' },
    { service: 'OKTB Permit - Child', source: 'Contract', price: 30, supplier: 'OKTB Services' },
  ],
  TRANSFERS_ONLY: [
    { service: 'Dubai City Private - Sedan', source: 'Contract', price: 180, supplier: 'Transfer Co A' },
    { service: 'Dubai City Private - Sedan', source: 'Supplier API', price: 200, supplier: 'Transfer Co B' },
    { service: 'Dubai to Abu Dhabi - Sedan', source: 'Contract', price: 350, supplier: 'Transfer Co A' },
    { service: 'Dubai to Abu Dhabi - Sedan', source: 'Excel Sheet', price: 380, supplier: 'Transfer Co C' },
  ],
  TICKETS_ONLY: [
    { service: 'Dubai Aquarium', source: 'Contract', price: 95, supplier: 'Ticket Partner A' },
    { service: 'Dubai Aquarium', source: 'Supplier API', price: 110, supplier: 'Direct' },
    { service: 'Global Village', source: 'Contract', price: 25, supplier: 'Ticket Partner A' },
    { service: 'IMG Worlds', source: 'Contract', price: 285, supplier: 'Ticket Partner A' },
    { service: 'IMG Worlds', source: 'Supplier API', price: 310, supplier: 'Direct' },
  ],
};

const NewEnquiry: React.FC = () => {
  const navigate = useNavigate();
  const agents = [
    { id: '1', name: 'Classic Holidays UK', email: '@classic.co.uk', phone: '+44 20 7123 4567' },
    { id: '2', name: 'Travel Plus Germany', email: 'info@travelplus.de', phone: '+49 30 9876 5432' },
    { id: '3', name: 'Asia Tours Japan', email: 'booking@asiatours.jp', phone: '+81 3 1234 5678' },
    { id: '4', name: 'Global Travels USA', email: 'reservations@globaltravels.com', phone: '+1 212 555 0123' },
    { id: '5', name: 'Voyager India', email: 'sales@voyager.in', phone: '+91 22 3344 5566' },
  ];

  const [countries] = useState([
    'United Kingdom', 'Germany', 'France', 'Italy', 'Spain',
    'United States', 'Canada', 'Australia', 'Japan', 'China',
    'India', 'Russia', 'Saudi Arabia', 'Egypt', 'South Africa',
    'Brazil', 'Mexico', 'Argentina', 'UAE', 'Others',
  ]);

  const [destinations, setDestinations] = useState<Destination[]>([
    { id: '1', city: 'Dubai', hotel: '', category: '4', checkIn: '', checkOut: '', nights: 0, rooms: 1, roomType: 'Standard', mealPlan: 'BB' }
  ]);

  const [formData, setFormData] = useState({
    agentId: '',
    guestName: '',
    adults: 2,
    children: 1,
    infants: 0,
    checkIn: '',
    checkOut: '',
    country: '',
    services: {
      HOTEL: true,
      AIRPORT_TRANSFER: false,
      ATTRACTIONS: false,
      VISA: false,
      OKTB: false,
      TRANSFERS_ONLY: false,
      TICKETS_ONLY: false,
    },
    notes: '',
  });

  const [isCalculating, setIsCalculating] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [hotelResults, setHotelResults] = useState<{ destId: string; destCity: string; nights: number; rooms: number; adults: number; children: number; selectedCategory: string; starOptions: StarOption[] }[]>([]);
  const [selectedStars, setSelectedStars] = useState<Record<string, string>>({});
  const [otherServiceResults, setOtherServiceResults] = useState<{ service: string; serviceName: string; items: { name: string; cheapestRate: number; cheapestSource: string; allRates: { source: string; price: number; isCheapest: boolean }[] }[]; total: number }[]>([]);
  const [grandTotal, setGrandTotal] = useState(0);
  const [expandedService, setExpandedService] = useState<string | null>(null);

  // Calculate nights automatically
  useEffect(() => {
    setDestinations(prev => prev.map(dest => ({
      ...dest,
      nights: dest.checkIn && dest.checkOut
        ? Math.max(0, Math.ceil((new Date(dest.checkOut).getTime() - new Date(dest.checkIn).getTime()) / (1000 * 60 * 60 * 24)))
        : 0
    })));
  }, [destinations.map(d => `${d.checkIn}-${d.checkOut}`).join(',')]);

  const addDestination = () => {
    setDestinations([...destinations, {
      id: Date.now().toString(),
      city: 'Dubai',
      hotel: '',
      category: '4',
      checkIn: '',
      checkOut: '',
      nights: 0,
      rooms: 1,
      roomType: 'Standard',
      mealPlan: 'BB'
    }]);
  };

  const removeDestination = (id: string) => {
    if (destinations.length > 1) {
      setDestinations(destinations.filter(d => d.id !== id));
    }
  };

  const updateDestination = (id: string, field: keyof Destination, value: any) => {
    setDestinations(destinations.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const handleServiceToggle = (serviceId: string) => {
    setFormData({
      ...formData,
      services: { ...formData.services, [serviceId as keyof typeof formData.services]: !formData.services[serviceId as keyof typeof formData.services] }
    });
  };

  const getOccupancyRate = (rate: typeof HOTEL_RATES['Dubai'][0], adults: number) => {
    if (adults >= 3) return rate.triple;
    if (adults >= 2) return rate.double;
    return rate.single;
  };

  const calculateRates = () => {
    setIsCalculating(true);
    setShowResults(true);

    setTimeout(() => {
      // HOTEL CALCULATION - by star category
      const hotelCalc: typeof hotelResults = [];

      if (formData.services.HOTEL) {
        destinations.forEach(dest => {
          const cityRates = HOTEL_RATES[dest.city] || HOTEL_RATES['Dubai'];
          const starOptions: StarOption[] = [];

          ['3', '4', '5'].forEach(star => {
            const categoryRates = cityRates.filter(r => r.category === star);
            if (categoryRates.length === 0) return;

            // Group by hotel name, find cheapest per hotel
            const hotelGroups: Record<string, typeof categoryRates> = {};
            categoryRates.forEach(r => {
              if (!hotelGroups[r.name]) hotelGroups[r.name] = [];
              hotelGroups[r.name].push(r);
            });

            const hotels = Object.entries(hotelGroups).map(([name, rates]) => {
              const cheapest = rates.reduce((min, r) => {
                const rate = getOccupancyRate(r, formData.adults);
                const minRate = getOccupancyRate(min, formData.adults);
                return rate < minRate ? r : min;
              });
              const cheapestRate = getOccupancyRate(cheapest, formData.adults);

              return rates.map(r => ({
                name,
                source: r.source,
                rate: getOccupancyRate(r, formData.adults),
                mealPlan: r.mealPlan,
                roomType: r.roomType,
                isCheapest: getOccupancyRate(r, formData.adults) === cheapestRate && r.source === cheapest.source,
              }));
            }).flat();

            // Find overall cheapest in this star category
            const cheapestHotelRate = hotels.reduce((min, h) => h.rate < min.rate ? h : min);
            const nights = dest.nights || 1;
            const rooms = dest.rooms || 1;

            // Child cost
            let childCost = 0;
            if (formData.children > 0) {
              const catRate = categoryRates[0];
              childCost = catRate.childWithBed * formData.children;
            }

            const totalCost = (cheapestHotelRate.rate * nights * rooms) + (childCost * nights);

            starOptions.push({
              category: star,
              hotels,
              cheapestRate: cheapestHotelRate.rate,
              cheapestHotel: cheapestHotelRate.name,
              cheapestSource: cheapestHotelRate.source,
              totalCost,
              nights,
              rooms,
            });
          });

          // Default select the cheapest star
          if (!selectedStars[dest.id]) {
            const cheapestStar = starOptions.reduce((min, s) => s.cheapestRate < min.cheapestRate ? s : min);
            setSelectedStars(prev => ({ ...prev, [dest.id]: cheapestStar.category }));
          }

          hotelCalc.push({
            destId: dest.id,
            destCity: dest.city,
            nights: dest.nights || 1,
            rooms: dest.rooms || 1,
            adults: formData.adults,
            children: formData.children,
            selectedCategory: selectedStars[dest.id] || '3',
            starOptions,
          });
        });
      }

      setHotelResults(hotelCalc);

      // OTHER SERVICES CALCULATION
      const otherCalc: typeof otherServiceResults = [];

      Object.entries(formData.services).forEach(([key, isSelected]) => {
        if (!isSelected || key === 'HOTEL') return;
        const serviceData = OTHER_SERVICE_RATES[key as keyof typeof OTHER_SERVICE_RATES];
        if (!serviceData) return;

        // Group by service name
        const groups: Record<string, typeof serviceData> = {};
        serviceData.forEach(r => {
          if (!groups[r.service]) groups[r.service] = [];
          groups[r.service].push(r);
        });

        let serviceTotal = 0;
        const items = Object.entries(groups).map(([name, rates]) => {
          const cheapest = rates.reduce((min, r) => r.price < min.price ? r : min);
          const paxMultiplier = key === 'VISA' || key === 'OKTB' ? (formData.adults + formData.children) : 1;
          serviceTotal += cheapest.price * paxMultiplier;

          return {
            name,
            cheapestRate: cheapest.price,
            cheapestSource: cheapest.source,
            allRates: rates.map(r => ({
              source: r.source,
              price: r.price,
              isCheapest: r.price === cheapest.price && r.source === cheapest.source,
            }))
          };
        });

        const serviceName = SERVICE_TYPES.find(s => s.id === key)?.name || key;
        otherCalc.push({ service: key, serviceName, items, total: serviceTotal });
      });

      setOtherServiceResults(otherCalc);

      // GRAND TOTAL
      const hotelTotal = hotelCalc.reduce((sum, h) => {
        const selected = h.starOptions.find(s => s.category === (selectedStars[h.destId] || '3'));
        return sum + (selected?.totalCost || 0);
      }, 0);
      const otherTotal = otherCalc.reduce((sum, s) => sum + s.total, 0);
      setGrandTotal(hotelTotal + otherTotal);

      setIsCalculating(false);
    }, 1200);
  };

  // Recalculate grand total when star selection changes
  useEffect(() => {
    if (!showResults || hotelResults.length === 0) return;
    const hotelTotal = hotelResults.reduce((sum, h) => {
      const selected = h.starOptions.find(s => s.category === (selectedStars[h.destId] || '3'));
      return sum + (selected?.totalCost || 0);
    }, 0);
    const otherTotal = otherServiceResults.reduce((sum, s) => sum + s.total, 0);
    setGrandTotal(hotelTotal + otherTotal);
  }, [selectedStars]);

  const selectStar = (destId: string, star: string) => {
    setSelectedStars(prev => ({ ...prev, [destId]: star }));
  };

  const generateQuote = () => navigate('/quotes');
  const saveEnquiry = () => navigate('/enquiries');

  const renderStars = (count: number) => {
    return Array.from({ length: count }).map((_, i) => (
      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400 inline" />
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Building2 className="w-8 h-8" />
            <h1 className="text-2xl font-bold">Dubai Tourism Portal</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm opacity-80">Operator: John Doe</span>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-gray-900 min-h-screen text-white sticky top-0">
          <nav className="p-4 space-y-2">
            <Link to="/enquiries/new" className="flex items-center space-x-3 bg-indigo-600 px-4 py-3 rounded-lg">
              <FileText className="w-5 h-5" /><span>New Enquiry</span>
            </Link>
            <Link to="/enquiries" className="flex items-center space-x-3 hover:bg-gray-800 px-4 py-3 rounded-lg">
              <FileText className="w-5 h-5" /><span>Enquiries</span>
            </Link>
            <Link to="/quotes" className="flex items-center space-x-3 hover:bg-gray-800 px-4 py-3 rounded-lg">
              <Ticket className="w-5 h-5" /><span>Quotes</span>
            </Link>
            <Link to="/rates" className="flex items-center space-x-3 hover:bg-gray-800 px-4 py-3 rounded-lg">
              <CreditCard className="w-5 h-5" /><span>Rate Management</span>
            </Link>
            <Link to="/agents" className="flex items-center space-x-3 hover:bg-gray-800 px-4 py-3 rounded-lg">
              <Users className="w-5 h-5" /><span>Agents</span>
            </Link>
            <Link to="/reports" className="flex items-center space-x-3 hover:bg-gray-800 px-4 py-3 rounded-lg">
              <Sparkles className="w-5 h-5" /><span>Reports</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <div className="mb-6 flex items-center">
            <Link to="/enquiries" className="text-gray-600 hover:text-gray-800 flex items-center mr-4">
              <ArrowLeft className="w-5 h-5 mr-2" />Back
            </Link>
            <h2 className="text-2xl font-bold text-gray-800">New Query / Enquiry Entry</h2>
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* Left Column */}
            <div className="col-span-8 space-y-6">

              {/* GUEST INFORMATION */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center border-b pb-3">
                  <Users className="w-5 h-5 mr-2 text-indigo-600" />
                  Guest Information
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Agent Name <span className="text-red-500">*</span></label>
                    <select value={formData.agentId} onChange={(e) => setFormData({ ...formData, agentId: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500">
                      <option value="">-- Select Agent --</option>
                      {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Guest Name <span className="text-red-500">*</span></label>
                    <input type="text" value={formData.guestName} onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500" placeholder="Enter guest name" />
                  </div>

                  {/* PAX */}
                  <div className="col-span-2 bg-gray-50 rounded-lg p-4">
                    <label className="block text-sm font-medium text-gray-700 mb-3">No. of Pax <span className="text-red-500">*</span></label>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { label: 'Adults', key: 'adults' as const, min: 1 },
                        { label: 'Children', key: 'children' as const, min: 0 },
                        { label: 'Infants', key: 'infants' as const, min: 0 },
                      ].map(pax => (
                        <div key={pax.key}>
                          <label className="text-xs text-gray-600 font-medium">{pax.label}</label>
                          <div className="flex items-center border rounded-lg bg-white mt-1">
                            <button onClick={() => setFormData({ ...formData, [pax.key]: Math.max(pax.min, formData[pax.key] - 1) })}
                              className="px-3 py-2 text-indigo-600 hover:bg-gray-100 rounded-l-lg font-bold">−</button>
                            <span className="flex-1 text-center font-bold text-lg">{formData[pax.key]}</span>
                            <button onClick={() => setFormData({ ...formData, [pax.key]: formData[pax.key] + 1 })}
                              className="px-3 py-2 text-indigo-600 hover:bg-gray-100 rounded-r-lg font-bold">+</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check In <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input type="date" value={formData.checkIn} onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Check Out <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input type="date" value={formData.checkOut} onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Country <span className="text-red-500">*</span></label>
                    <select value={formData.country} onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500">
                      <option value="">-- Select Country --</option>
                      {countries.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* TRIP DETAILS / SERVICES */}
              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center border-b pb-3">
                  <MapPin className="w-5 h-5 mr-2 text-indigo-600" />
                  Trip Details / Services Required
                </h3>

                {/* HOTEL */}
                <div className="mb-6">
                  <div className="flex items-center mb-4 cursor-pointer" onClick={() => handleServiceToggle('HOTEL')}>
                    {formData.services.HOTEL
                      ? <CheckSquare className="w-5 h-5 mr-3 text-indigo-600" />
                      : <Square className="w-5 h-5 mr-3 text-gray-400" />
                    }
                    <Hotel className="w-5 h-5 mr-2 text-gray-700" />
                    <span className="font-bold text-gray-800">HOTEL</span>
                  </div>

                  {formData.services.HOTEL && (
                    <>
                      {destinations.map((dest, index) => (
                        <div key={dest.id} className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-5 mb-4">
                          <div className="flex items-center justify-between mb-4">
                            <span className="bg-amber-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                              Destination #{index + 1}
                            </span>
                            {destinations.length > 1 && (
                              <button onClick={() => removeDestination(dest.id)}
                                className="flex items-center space-x-1 bg-red-100 hover:bg-red-200 text-red-600 px-3 py-1.5 rounded-lg text-sm">
                                <X className="w-4 h-4" /><span>Remove</span>
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                              <select value={dest.city} onChange={(e) => updateDestination(dest.id, 'city', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 text-sm">
                                <option value="Dubai">Dubai</option>
                                <option value="Abu Dhabi">Abu Dhabi</option>
                                <option value="Other">Other</option>
                              </select>
                            </div>
                            {dest.city === 'Other' && (
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">City Name</label>
                                <input type="text" value={dest.customCity || ''} onChange={(e) => updateDestination(dest.id, 'customCity', e.target.value)}
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 text-sm" placeholder="Enter city" />
                              </div>
                            )}
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                              <select value={dest.category} onChange={(e) => updateDestination(dest.id, 'category', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 text-sm">
                                <option value="3">⭐⭐⭐ 3 Star</option>
                                <option value="4">⭐⭐⭐⭐ 4 Star</option>
                                <option value="5">⭐⭐⭐⭐⭐ 5 Star</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Room Type</label>
                              <select value={dest.roomType} onChange={(e) => updateDestination(dest.id, 'roomType', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 text-sm">
                                <option value="Standard">Standard</option>
                                <option value="Deluxe">Deluxe</option>
                                <option value="Suite">Suite</option>
                                <option value="Family">Family</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Meal Plan</label>
                              <select value={dest.mealPlan} onChange={(e) => updateDestination(dest.id, 'mealPlan', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 text-sm">
                                <option value="RO">RO - Room Only</option>
                                <option value="BB">BB - Bed & Breakfast</option>
                                <option value="HB">HB - Half Board</option>
                                <option value="FB">FB - Full Board</option>
                                <option value="AI">AI - All Inclusive</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Check-in</label>
                              <input type="date" value={dest.checkIn} onChange={(e) => updateDestination(dest.id, 'checkIn', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 text-sm" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Check-out</label>
                              <input type="date" value={dest.checkOut} onChange={(e) => updateDestination(dest.id, 'checkOut', e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 text-sm" />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Nights</label>
                              <div className="bg-white border border-gray-300 rounded-lg px-3 py-2">
                                <span className={`text-sm font-bold ${dest.nights > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                                  {dest.nights > 0 ? `${dest.nights} Night${dest.nights > 1 ? 's' : ''}` : 'Auto'}
                                </span>
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Rooms</label>
                              <input type="number" min="1" value={dest.rooms} onChange={(e) => updateDestination(dest.id, 'rooms', parseInt(e.target.value) || 1)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-amber-500 text-sm" />
                            </div>
                          </div>
                        </div>
                      ))}

                      <button onClick={addDestination}
                        className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-6 py-4 rounded-xl text-lg font-bold shadow-lg hover:shadow-xl transition-all">
                        <Plus className="w-6 h-6" />
                        <span>Add Destination +</span>
                      </button>
                    </>
                  )}
                </div>

                {/* OTHER SERVICES - VERTICAL */}
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="font-bold text-gray-700 mb-4">Required Services</h4>
                  <div className="space-y-2">
                    {SERVICE_TYPES.filter(s => s.id !== 'HOTEL').map((service) => {
                      const Icon = service.icon;
                      const isActive = formData.services[service.id as keyof typeof formData.services];
                      return (
                        <div key={service.id}
                          className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all ${isActive ? 'bg-indigo-50 border-indigo-300' : 'bg-white border-gray-200 hover:border-indigo-200'}`}
                          onClick={() => handleServiceToggle(service.id)}>
                          {isActive ? <CheckSquare className="w-5 h-5 mr-3 text-indigo-600" /> : <Square className="w-5 h-5 mr-3 text-gray-400" />}
                          <Icon className="w-5 h-5 mr-3 text-gray-600" />
                          <span className="font-semibold text-gray-800">{service.name}</span>
                          <span className="ml-auto text-xs text-gray-500">{service.description}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* ============================================ */}
              {/* AUTOMATIC PRICE CALCULATION RESULTS          */}
              {/* ============================================ */}
              {showResults && (
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center border-b pb-3">
                    <Sparkles className="w-5 h-5 mr-2 text-green-600" />
                    Automatic Price Calculation
                    <span className="ml-auto text-xs text-gray-500 font-normal">Best rates selected from all sources</span>
                  </h3>

                  {isCalculating ? (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mb-4"></div>
                      <p className="text-gray-600 font-medium">Analyzing rates from all sources...</p>
                      <p className="text-xs text-gray-400 mt-1">Checking Contract, Supplier API, Excel, Google Sheet</p>
                    </div>
                  ) : (
                    <div className="space-y-6">

                      {/* HOTEL RESULTS - BY STAR CATEGORY */}
                      {hotelResults.map((result) => {
                        return (
                          <div key={result.destId} className="border border-gray-200 rounded-xl overflow-hidden">
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-5 py-3 flex items-center justify-between">
                              <div className="flex items-center">
                                <Hotel className="w-5 h-5 mr-2" />
                                <span className="font-bold">HOTEL — {result.destCity}</span>
                              </div>
                              <span className="text-sm opacity-80">{result.nights} Night{result.nights > 1 ? 's' : ''} • {result.rooms} Room{result.rooms > 1 ? 's' : ''} • {result.adults}A {result.children > 0 ? `+ ${result.children}C` : ''}</span>
                            </div>

                            {/* STAR CATEGORY OPTIONS */}
                            <div className="p-4">
                              <p className="text-sm font-medium text-gray-600 mb-3">Select hotel category — cheapest rate shown for each:</p>

                              <div className="grid grid-cols-3 gap-4 mb-4">
                                {result.starOptions.map((opt) => {
                                  const isSelected = selectedStars[result.destId] === opt.category;
                                  return (
                                    <div
                                      key={opt.category}
                                      onClick={() => selectStar(result.destId, opt.category)}
                                      className={`relative cursor-pointer rounded-xl border-2 p-4 transition-all ${
                                        isSelected
                                          ? 'border-green-500 bg-green-50 shadow-lg ring-2 ring-green-200'
                                          : 'border-gray-200 bg-white hover:border-indigo-300 hover:shadow'
                                      }`}
                                    >
                                      {isSelected && (
                                        <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">✓</div>
                                      )}

                                      {/* Star Rating */}
                                      <div className="flex items-center mb-2">
                                        {renderStars(parseInt(opt.category))}
                                        <span className="ml-2 text-sm font-bold text-gray-700">{opt.category} STAR</span>
                                      </div>

                                      {/* Cheapest Hotel Name */}
                                      <p className="text-sm font-semibold text-gray-800 mb-1">{opt.cheapestHotel}</p>
                                      <p className="text-xs text-gray-500 mb-3">Source: {opt.cheapestSource}</p>

                                      {/* Rate Per Night */}
                                      <div className="bg-white rounded-lg p-3 border border-gray-100">
                                        <div className="flex items-baseline justify-between">
                                          <span className="text-xs text-gray-500">Per Night</span>
                                          <span className="text-xl font-black text-gray-800">{opt.cheapestRate} <span className="text-xs font-normal text-gray-500">AED</span></span>
                                        </div>
                                        <div className="border-t border-dashed border-gray-200 mt-2 pt-2">
                                          <div className="text-xs text-gray-600">
                                            {opt.cheapestRate} × {opt.nights} night{opt.nights > 1 ? 's' : ''} × {opt.rooms} room{opt.rooms > 1 ? 's' : ''} = <span className="font-bold text-gray-800">{opt.cheapestRate * opt.nights * opt.rooms} AED</span>
                                          </div>
                                          {result.children > 0 && (
                                            <div className="text-xs text-orange-600 mt-1">
                                              + Child: {opt.hotels[0]?.rate ? Math.round(opt.hotels[0].rate * 0.3) : 0} × {result.children} = {opt.hotels[0]?.rate ? Math.round(opt.hotels[0].rate * 0.3 * result.children) : 0} AED
                                            </div>
                                          )}
                                        </div>
                                        <div className="mt-2 pt-2 border-t border-gray-200">
                                          <div className="flex justify-between items-baseline">
                                            <span className="text-xs font-medium text-gray-600">TOTAL</span>
                                            <span className={`text-lg font-black ${isSelected ? 'text-green-600' : 'text-gray-800'}`}>
                                              {opt.totalCost.toLocaleString()} AED
                                            </span>
                                          </div>
                                        </div>
                                      </div>

                                      {isSelected && (
                                        <div className="mt-3 text-center">
                                          <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">✅ SELECTED</span>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Rate Comparison Table for selected category */}
                              {(() => {
                                const selectedOpt = result.starOptions.find(s => s.category === selectedStars[result.destId]);
                                if (!selectedOpt) return null;

                                // Group hotels
                                const hotelNames = [...new Set(selectedOpt.hotels.map(h => h.name))];

                                return (
                                  <div className="bg-gray-50 rounded-lg p-4">
                                    <p className="text-sm font-bold text-gray-700 mb-3 flex items-center">
                                      📊 Rate Comparison — {selectedOpt.category}★ Hotels in {result.destCity}
                                    </p>
                                    <div className="overflow-x-auto">
                                      <table className="w-full text-sm">
                                        <thead>
                                          <tr className="bg-gray-200">
                                            <th className="px-3 py-2 text-left font-medium text-gray-600">Hotel</th>
                                            <th className="px-3 py-2 text-left font-medium text-gray-600">Source</th>
                                            <th className="px-3 py-2 text-right font-medium text-gray-600">Rate/Night</th>
                                            <th className="px-3 py-2 text-center font-medium text-gray-600">Best</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                          {hotelNames.map(hotelName => {
                                            const hotelRates = selectedOpt.hotels.filter(h => h.name === hotelName);
                                            return hotelRates.map((h, idx) => (
                                              <tr key={`${hotelName}-${idx}`} className={h.isCheapest ? 'bg-green-50' : 'bg-white'}>
                                                <td className="px-3 py-2 font-medium text-gray-800">
                                                  {idx === 0 ? hotelName : ''}
                                                </td>
                                                <td className="px-3 py-2 text-gray-600">{h.source}</td>
                                                <td className={`px-3 py-2 text-right font-bold ${h.isCheapest ? 'text-green-600' : 'text-gray-700'}`}>
                                                  {h.rate} AED
                                                </td>
                                                <td className="px-3 py-2 text-center">
                                                  {h.isCheapest && <span className="text-green-600 font-bold">⭐ Cheapest</span>}
                                                </td>
                                              </tr>
                                            ));
                                          })}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        );
                      })}

                      {/* OTHER SERVICES RESULTS */}
                      {otherServiceResults.map((svc) => (
                        <div key={svc.service} className="border border-gray-200 rounded-xl overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-5 py-3 flex items-center justify-between cursor-pointer"
                            onClick={() => setExpandedService(expandedService === svc.service ? null : svc.service)}
                          >
                            <div className="flex items-center">
                              {SERVICE_TYPES.find(s => s.id === svc.service)?.icon && (() => {
                                const Icon = SERVICE_TYPES.find(s => s.id === svc.service)!.icon;
                                return <Icon className="w-5 h-5 mr-2" />;
                              })()}
                              <span className="font-bold">{svc.serviceName}</span>
                            </div>
                            <div className="flex items-center space-x-3">
                              <span className="text-lg font-bold">{svc.total.toLocaleString()} AED</span>
                              {expandedService === svc.service ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                            </div>
                          </div>

                          {expandedService === svc.service && (
                            <div className="p-4">
                              {svc.items.map((item, idx) => (
                                <div key={idx} className="mb-3 last:mb-0">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="font-medium text-gray-800 text-sm">{item.name}</span>
                                    <span className="font-bold text-green-600 text-sm">{item.cheapestRate} AED <span className="text-xs text-gray-500">({item.cheapestSource})</span></span>
                                  </div>
                                  <div className="flex space-x-2">
                                    {item.allRates.map((r, rIdx) => (
                                      <span key={rIdx} className={`text-xs px-2 py-1 rounded ${r.isCheapest ? 'bg-green-100 text-green-700 font-bold' : 'bg-gray-100 text-gray-600'}`}>
                                        {r.source}: {r.price} AED {r.isCheapest && '⭐'}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}

                      {/* ============================================ */}
                      {/* GRAND TOTAL                                  */}
                      {/* ============================================ */}
                      <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-green-100 text-sm font-medium">GRAND TOTAL — Cheapest Rates Selected</p>
                            <p className="text-4xl font-black mt-1">{grandTotal.toLocaleString()} <span className="text-lg">AED</span></p>
                          </div>
                          <div className="text-right space-y-1">
                            {hotelResults.map(h => {
                              const sel = h.starOptions.find(s => s.category === selectedStars[h.destId]);
                              return sel ? (
                                <p key={h.destId} className="text-sm text-green-100">
                                  🏨 {h.destCity} ({sel.category}★): {sel.totalCost.toLocaleString()} AED
                                </p>
                              ) : null;
                            })}
                            {otherServiceResults.map(s => (
                              <p key={s.service} className="text-sm text-green-100">
                                {s.serviceName}: {s.total.toLocaleString()} AED
                              </p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column - Summary */}
            <div className="col-span-4 space-y-6">
              {/* Services Summary */}
              <div className="bg-white rounded-xl shadow-sm border p-6 sticky top-6">
                <h3 className="text-sm font-bold text-gray-800 mb-3 uppercase tracking-wide">Services Selected</h3>
                <div className="space-y-2 mb-4">
                  {SERVICE_TYPES.filter(s => formData.services[s.id as keyof typeof formData.services]).map((s) => {
                    const Icon = s.icon;
                    return (
                      <div key={s.id} className="flex items-center text-green-600 text-sm">
                        <CheckSquare className="w-4 h-4 mr-2" />
                        <Icon className="w-4 h-4 mr-2" />
                        <span className="font-medium">{s.name}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Info */}
                <div className="bg-indigo-50 rounded-lg p-3 mb-4">
                  <div className="text-xs space-y-1 text-indigo-700">
                    <p>📅 {formData.checkIn || '—'} → {formData.checkOut || '—'}</p>
                    <p>👥 {formData.adults}A / {formData.children}C / {formData.infants}I</p>
                    <p>🏨 {destinations.length} Destination{destinations.length > 1 ? 's' : ''}</p>
                  </div>
                </div>

                {/* Selected Star Summary */}
                {showResults && !isCalculating && hotelResults.length > 0 && (
                  <div className="bg-amber-50 rounded-lg p-3 mb-4">
                    <p className="text-xs font-bold text-amber-800 mb-1">Selected Hotels</p>
                    {hotelResults.map(h => {
                      const sel = h.starOptions.find(s => s.category === selectedStars[h.destId]);
                      return sel ? (
                        <div key={h.destId} className="text-xs text-amber-700">
                          {h.destCity}: {renderStars(parseInt(sel.category))} — {sel.cheapestHotel}
                        </div>
                      ) : null;
                    })}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button onClick={calculateRates} disabled={isCalculating}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-4 py-3 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg disabled:opacity-50">
                    <Sparkles className="w-5 h-5" />
                    <span>Calculate Cheapest Rate</span>
                  </button>

                  {showResults && !isCalculating && (
                    <>
                      <button onClick={generateQuote}
                        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-4 py-3 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-lg">
                        <Ticket className="w-5 h-5" />
                        <span>Generate Quote</span>
                      </button>
                      <button onClick={saveEnquiry}
                        className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-xl font-semibold flex items-center justify-center space-x-2">
                        <FileText className="w-5 h-5" />
                        <span>Save Enquiry Only</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Grand Total */}
                {showResults && !isCalculating && grandTotal > 0 && (
                  <div className="mt-4 bg-green-600 text-white rounded-xl p-4 text-center">
                    <p className="text-xs text-green-200 font-medium">CHEAPEST TOTAL</p>
                    <p className="text-3xl font-black">{grandTotal.toLocaleString()} AED</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default NewEnquiry;
