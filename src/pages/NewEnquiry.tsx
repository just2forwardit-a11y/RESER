import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin, Plane, Shield, Umbrella, Car, Ticket,
  Plus, Minus, X, Check, ChevronDown, Hotel,
  Package, Globe, Map, Coffee, Ship, Camera,
  Music, Utensils, Bus, Bike, ShoppingBag,
  Waves, Sun, Star, Users, Calendar, FileText,
  Palette, ArrowLeftRight, Edit2
} from "lucide-react";
import { customServicesStore, CustomService } from "../services/customServicesStore";
import { bookingNumberService } from "../services/bookingNumberService";
import { enquiriesDb } from "../lib/db";
import HotelRateCalculator from "../components/HotelRateCalculator";
import { RateResult } from "../services/hotelRateEngine";

interface NewEnquiryProps { user?: any; }

// ─── HOTEL MODAL TYPES ───────────────────────────────────────────────────────
type StayType = "single" | "multi-hotel" | "multi-city";

interface HotelEntry {
  id: number;
  city: string;
  area: string;
  hotelName: string;
  nights: number;
  preferredHotel: string;
  category: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  meal: string;
}

interface CityGroup {
  id: number;
  city: string;
  hotels: HotelEntry[];
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const CITIES = ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah", "Al Ain"];
const CATEGORIES = ["2★", "3★", "4★", "5★"];
const ROOM_TYPES = ["Standard Room", "Superior Room", "Deluxe Room", "Premium Room", "Suite", "Family Room", "Presidential Suite", "Connecting Rooms"];
const MEAL_PLANS = ["RO", "BB", "HB", "FB", "AI"];
const AGENTS = [
  { id: 1, name: "Gulf Travels LLC", email: "info@gulftravels.com" },
  { id: 2, name: "Desert Adventures", email: "booking@desertadv.com" },
  { id: 3, name: "Oasis Tours", email: "reservations@oasistours.ae" },
  { id: 4, name: "Golden Sands Travel", email: "contact@goldensands.com" },
  { id: 5, name: "Arabian Nights Holidays", email: "info@arabiannights.ae" },
  { id: 6, name: "Emirates Vacations", email: "booking@emiratesvacations.com" },
  { id: 7, name: "Pearl Tourism", email: "reservations@pearltourism.ae" },
  { id: 8, name: "Cruz Bay Travel", email: "info@cruzbaytravel.com" },
];
const COUNTRIES = [
  "United Arab Emirates", "Saudi Arabia", "Qatar", "Kuwait", "Oman", "Bahrain",
  "India", "Pakistan", "Sri Lanka", "Bangladesh", "Nepal",
  "United Kingdom", "France", "Germany", "Italy", "Spain", "Russia",
  "United States", "Canada", "Australia", "New Zealand",
  "China", "Japan", "South Korea", "Singapore", "Malaysia", "Thailand",
  "Egypt", "Morocco", "Turkey", "Jordan", "South Africa", "Nigeria", "Brazil",
];

const DEFAULT_SERVICES = [
  { name: "HOTEL", icon: Hotel, color: "blue" },
  { name: "INTER HOTEL", icon: ArrowLeftRight, color: "teal" },
  { name: "AIRPORT TRANSFER", icon: Plane, color: "sky" },
  { name: "ATTRACTIONS", icon: Palette, color: "purple" },
  { name: "VISA", icon: Shield, color: "green" },
  { name: "OKTB", icon: Umbrella, color: "orange" },
  { name: "TRANSFERS - ONLY", icon: Car, color: "red" },
  { name: "TICKETS - ONLY", icon: Ticket, color: "pink" },
];

const SERVICE_COLOR_MAP: Record<string, string> = {
  blue: "bg-blue-600", teal: "bg-teal-600", sky: "bg-sky-600",
  purple: "bg-purple-600", green: "bg-green-600", orange: "bg-orange-500",
  red: "bg-red-600", pink: "bg-pink-600",
};

const ICON_MAP: Record<string, React.ElementType> = {
  Package, Globe, Map, Coffee, Ship, Camera, Music, Utensils,
  Bus, Bike, ShoppingBag, Waves, Sun, Star, Hotel, Plane,
  Car, Shield, Umbrella, Ticket, FileText, Users, Calendar, MapPin,
};

function newHotel(id: number, city = ""): HotelEntry {
  return { id, city, area: "", hotelName: "", nights: 1, preferredHotel: "", category: "4★", roomType: "", checkIn: "", checkOut: "", meal: "BB" };
}

function newCityGroup(id: number): CityGroup {
  return { id, city: "", hotels: [newHotel(Date.now())] };
}

// ─── HOTEL MODAL ─────────────────────────────────────────────────────────────
function HotelModal({ onClose, onConfirm, existing, globalAdults, globalChildren, globalCheckin, globalCheckout }: {
  onClose: () => void;
  onConfirm: (data: { stayType: StayType; hotels?: HotelEntry[]; cityGroups?: CityGroup[] }) => void;
  existing?: { stayType: StayType; hotels?: HotelEntry[]; cityGroups?: CityGroup[] };
  globalAdults?: number;
  globalChildren?: number;
  globalCheckin?: string;
  globalCheckout?: string;
}) {
  const [stayType, setStayType] = useState<StayType>(existing?.stayType || "single");
  const [hotels, setHotels] = useState<HotelEntry[]>(existing?.hotels || [newHotel(1)]);
  const [cityGroups, setCityGroups] = useState<CityGroup[]>(existing?.cityGroups || [newCityGroup(1)]);
  const [selectedRates, setSelectedRates] = useState<{ [hotelId: number]: { rate: RateResult; category: string } }>({});

  const handleRateSelected = (hotelId: number, rate: RateResult, category: string) => {
    setSelectedRates(prev => ({ ...prev, [hotelId]: { rate, category } }));
  };

  // ── helpers ──
  const updateHotel = (id: number, key: keyof HotelEntry, value: string | number) => {
    setHotels(h => h.map(x => x.id === id ? { ...x, [key]: value } : x));
  };
  const addHotel = () => setHotels(h => [...h, newHotel(Date.now())]);
  const removeHotel = (id: number) => setHotels(h => h.filter(x => x.id !== id));

  const updateCityHotel = (gid: number, hid: number, key: keyof HotelEntry, value: string | number) => {
    setCityGroups(gs => gs.map(g => g.id === gid
      ? { ...g, hotels: g.hotels.map(h => h.id === hid ? { ...h, [key]: value } : h) }
      : g));
  };
  const addCityHotel = (gid: number) => {
    setCityGroups(gs => gs.map(g => g.id === gid
      ? { ...g, hotels: [...g.hotels, newHotel(Date.now(), g.city)] }
      : g));
  };
  const removeCityHotel = (gid: number, hid: number) => {
    setCityGroups(gs => gs.map(g => g.id === gid
      ? { ...g, hotels: g.hotels.filter(h => h.id !== hid) }
      : g));
  };
  const addCity = () => setCityGroups(gs => [...gs, newCityGroup(Date.now())]);
  const removeCity = (gid: number) => setCityGroups(gs => gs.filter(g => g.id !== gid));
  const updateCityName = (gid: number, city: string) => {
    setCityGroups(gs => gs.map(g => g.id === gid
      ? { ...g, city, hotels: g.hotels.map(h => ({ ...h, city })) }
      : g));
  };

  const totalNights = stayType === "multi-city"
    ? cityGroups.reduce((s, g) => s + g.hotels.reduce((hs, h) => hs + (h.nights || 0), 0), 0)
    : hotels.reduce((s, h) => s + (h.nights || 0), 0);

  const totalHotels = stayType === "multi-city"
    ? cityGroups.reduce((s, g) => s + g.hotels.length, 0)
    : hotels.length;

  const handleConfirm = () => {
    if (stayType === "multi-city") {
      onConfirm({ stayType, cityGroups });
    } else {
      onConfirm({ stayType, hotels });
    }
  };

  // ── hotel entry card ──
  const HotelCard = ({ hotel, onUpdate, onRemove, showRemove }: {
    hotel: HotelEntry;
    onUpdate: (key: keyof HotelEntry, val: string | number) => void;
    onRemove: () => void;
    showRemove: boolean;
  }) => {
    const checkIn = hotel.checkIn || globalCheckin || '';
    const checkOut = hotel.checkOut || globalCheckout || '';
    const nightsCalc = checkIn && checkOut
      ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
      : (hotel.nights || 1);
    const engineCriteria = {
      city: hotel.city,
      area: hotel.area || '',
      preferredHotel: hotel.hotelName || '',
      category: hotel.category,
      roomType: hotel.roomType || '',
      mealPlan: hotel.meal,
      checkIn,
      checkOut,
      nights: nightsCalc,
      adults: globalAdults || 2,
      children: globalChildren || 0,
      infants: 0,
      rooms: 1,
    };

    return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Hotel className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-semibold text-gray-700">Hotel Details</span>
        </div>
        {showRemove && (
          <button onClick={onRemove} className="text-red-400 hover:text-red-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* City - only for single/multi-hotel mode */}
        {(stayType === "single" || stayType === "multi-hotel") && (
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">🌆 Select City <span className="text-red-500">*</span></label>
            <select
              value={hotel.city}
              onChange={e => onUpdate("city", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">Select City</option>
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        )}

        {/* Nights */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">🌙 Number of Nights <span className="text-red-500">*</span></label>
          <input
            type="number"
            min="1"
            value={hotel.nights}
            onChange={e => onUpdate("nights", parseInt(e.target.value) || 1)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* Meal */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">🍽️ Meal Plan <span className="text-red-500">*</span></label>
          <select
            value={hotel.meal}
            onChange={e => onUpdate("meal", e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            {MEAL_PLANS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        {/* Preferred Hotel / Area */}
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">📍 Preferred Hotel / Area <span className="text-red-500">*</span></label>
          <input
            type="text"
            value={hotel.preferredHotel}
            onChange={e => onUpdate("preferredHotel", e.target.value)}
            placeholder="e.g. Rove Marina, Downtown area..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">⭐ Hotel Category <span className="text-red-500">*</span></label>
          <select
            value={hotel.category}
            onChange={e => onUpdate("category", e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Room Type - OPTIONAL */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">🚪 Room Type <span className="text-gray-400 font-normal">(optional)</span></label>
          <select
            value={hotel.roomType}
            onChange={e => onUpdate("roomType", e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">Any Room Type</option>
            {ROOM_TYPES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {/* Check-in - OPTIONAL */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">📅 Check-in Date <span className="text-gray-400 font-normal">(optional)</span></label>
          <input
            type="date"
            value={hotel.checkIn}
            onChange={e => onUpdate("checkIn", e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* Check-out - OPTIONAL */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">📅 Check-out Date <span className="text-gray-400 font-normal">(optional)</span></label>
          <input
            type="date"
            value={hotel.checkOut}
            onChange={e => onUpdate("checkOut", e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
      </div>

      {/* ── RATE ENGINE — shows after city & meal are selected ── */}
      {hotel.city && hotel.meal && (
        <HotelRateCalculator
          criteria={engineCriteria}
          onSelectRate={(rate) => handleRateSelected(hotel.id, rate, rate.rate.category)}
        />
      )}
    </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
      <div className="bg-gray-50 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col">

        {/* Modal Header */}
        <div className="bg-blue-600 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Hotel className="w-6 h-6" />
            <div>
              <h2 className="text-lg font-bold">HOTEL CONFIGURATION</h2>
              <p className="text-blue-100 text-xs">Select your stay type and fill hotel details</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 p-6 space-y-6">

          {/* STEP 1 - Stay Type */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Step 1 — Choose Stay Type</p>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: "single", label: "Single Hotel", sub: "1 hotel in 1 city", emoji: "🏨" },
                { key: "multi-hotel", label: "Multiple Hotels\nin Same City", sub: "Different hotels, 1 city", emoji: "🏨🏨" },
                { key: "multi-city", label: "Multiple Cities", sub: "Hotels in different cities", emoji: "🌆🌆" },
              ].map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setStayType(opt.key as StayType)}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    stayType === opt.key
                      ? "border-blue-600 bg-blue-50 shadow-md"
                      : "border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/40"
                  }`}
                >
                  <div className="text-2xl mb-1">{opt.emoji}</div>
                  <div className={`text-sm font-bold whitespace-pre-line ${stayType === opt.key ? "text-blue-700" : "text-gray-700"}`}>{opt.label}</div>
                  <div className="text-xs text-gray-500 mt-1">{opt.sub}</div>
                  {stayType === opt.key && (
                    <div className="mt-2 flex justify-center">
                      <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* STEP 2 - Hotel Details */}
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Step 2 — Hotel Details</p>

            {/* SINGLE HOTEL */}
            {stayType === "single" && (
              <HotelCard
                hotel={hotels[0]}
                onUpdate={(key, val) => updateHotel(hotels[0].id, key, val)}
                onRemove={() => {}}
                showRemove={false}
              />
            )}

            {/* MULTIPLE HOTELS IN SAME CITY */}
            {stayType === "multi-hotel" && (
              <div className="space-y-3">
                {hotels.map((hotel, idx) => (
                  <div key={hotel.id}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">{idx + 1}</span>
                      <span className="text-sm font-semibold text-gray-700">Hotel #{idx + 1}</span>
                    </div>
                    <HotelCard
                      hotel={hotel}
                      onUpdate={(key, val) => updateHotel(hotel.id, key, val)}
                      onRemove={() => removeHotel(hotel.id)}
                      showRemove={hotels.length > 1}
                    />
                  </div>
                ))}
                <button
                  onClick={addHotel}
                  className="w-full py-3 border-2 border-dashed border-blue-300 text-blue-600 rounded-xl text-sm font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Another Hotel
                </button>
              </div>
            )}

            {/* MULTIPLE CITIES */}
            {stayType === "multi-city" && (
              <div className="space-y-4">
                {cityGroups.map((group, gIdx) => (
                  <div key={group.id} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
                    {/* City Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <span className="w-7 h-7 bg-white/20 text-white rounded-full flex items-center justify-center text-sm font-bold">{gIdx + 1}</span>
                        <select
                          value={group.city}
                          onChange={e => updateCityName(group.id, e.target.value)}
                          className="bg-white/20 text-white border border-white/30 rounded-lg px-3 py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-white/50 flex-1"
                        >
                          <option value="" className="text-gray-800">Select City</option>
                          {CITIES.map(c => <option key={c} value={c} className="text-gray-800">{c}</option>)}
                        </select>
                      </div>
                      {cityGroups.length > 1 && (
                        <button onClick={() => removeCity(group.id)} className="text-white/70 hover:text-white ml-2 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Hotels in City */}
                    <div className="p-4 space-y-3">
                      {group.hotels.map((hotel, hIdx) => (
                        <div key={hotel.id}>
                          {group.hotels.length > 1 && (
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-xs text-gray-500 font-semibold">Hotel #{hIdx + 1}</span>
                            </div>
                          )}
                          {/* City Hotel Card - no city dropdown (city set at group level) */}
                          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                            <div className="flex justify-end mb-2">
                              {group.hotels.length > 1 && (
                                <button onClick={() => removeCityHotel(group.id, hotel.id)} className="text-red-400 hover:text-red-600 transition-colors">
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">🌙 Nights <span className="text-red-500">*</span></label>
                                <input type="number" min="1" value={hotel.nights}
                                  onChange={e => updateCityHotel(group.id, hotel.id, "nights", parseInt(e.target.value) || 1)}
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">🍽️ Meal Plan <span className="text-red-500">*</span></label>
                                <select value={hotel.meal}
                                  onChange={e => updateCityHotel(group.id, hotel.id, "meal", e.target.value)}
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                  {MEAL_PLANS.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                              </div>
                              <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-600 mb-1">📍 Preferred Hotel / Area <span className="text-red-500">*</span></label>
                                <input type="text" value={hotel.preferredHotel}
                                  onChange={e => updateCityHotel(group.id, hotel.id, "preferredHotel", e.target.value)}
                                  placeholder="Hotel name or area preference..."
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">⭐ Category <span className="text-red-500">*</span></label>
                                <select value={hotel.category}
                                  onChange={e => updateCityHotel(group.id, hotel.id, "category", e.target.value)}
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">🚪 Room Type <span className="text-gray-400 font-normal">(optional)</span></label>
                                <select value={hotel.roomType}
                                  onChange={e => updateCityHotel(group.id, hotel.id, "roomType", e.target.value)}
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                  <option value="">Any Room Type</option>
                                  {ROOM_TYPES.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">📅 Check-in <span className="text-gray-400 font-normal">(optional)</span></label>
                                <input type="date" value={hotel.checkIn}
                                  onChange={e => updateCityHotel(group.id, hotel.id, "checkIn", e.target.value)}
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">📅 Check-out <span className="text-gray-400 font-normal">(optional)</span></label>
                                <input type="date" value={hotel.checkOut}
                                  onChange={e => updateCityHotel(group.id, hotel.id, "checkOut", e.target.value)}
                                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Add Hotel in City */}
                      <button
                        onClick={() => addCityHotel(group.id)}
                        className="w-full py-2.5 border-2 border-dashed border-blue-300 text-blue-600 rounded-xl text-sm font-medium hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Add Hotel in {group.city || `City ${gIdx + 1}`}
                      </button>
                    </div>
                  </div>
                ))}

                {/* Add City */}
                <button
                  onClick={addCity}
                  className="w-full py-3 border-2 border-dashed border-indigo-300 text-indigo-600 rounded-xl text-sm font-semibold hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Another City
                </button>
              </div>
            )}
          </div>

          {/* SUMMARY */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-center gap-4">
            <div className="text-blue-600 text-2xl">📊</div>
            <div className="flex gap-6 text-sm">
              <div><span className="text-gray-500">Hotels:</span> <span className="font-bold text-blue-700">{totalHotels}</span></div>
              <div><span className="text-gray-500">Total Nights:</span> <span className="font-bold text-blue-700">{totalNights}</span></div>
              {stayType === "multi-city" && (
                <div><span className="text-gray-500">Cities:</span> <span className="font-bold text-blue-700">{cityGroups.length}</span></div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-white rounded-b-2xl">
          <button onClick={onClose} className="px-6 py-2.5 border border-gray-300 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md shadow-blue-500/30 transition-all flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            Confirm & Add to Enquiry
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function NewEnquiry({ user }: NewEnquiryProps = {}) {
  const navigate = useNavigate();

  // Guest info
  const [agentId, setAgentId] = useState("");
  const [guestName, setGuestName] = useState("");
  const [country, setCountry] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [pax, setPax] = useState({ adults: 2, children: 0, infants: 0 });

  // Services
  const [selectedServices, setSelectedServices] = useState<Record<string, boolean>>({});

  // Hotel modal
  const [showHotelModal, setShowHotelModal] = useState(false);
  const [hotelConfig, setHotelConfig] = useState<{ stayType: StayType; hotels?: HotelEntry[]; cityGroups?: CityGroup[] } | null>(null);

  // Custom services
  const [customServices, setCustomServices] = useState<CustomService[]>([]);
  const [selectedCustomServices, setSelectedCustomServices] = useState<Record<string, boolean>>({});
  const [customNotes, setCustomNotes] = useState<Record<string, string>>({});

  // Submit
  const [submitted, setSubmitted] = useState(false);
  const [bookingRef, setBookingRef] = useState("");

  useEffect(() => {
    const unsub = customServicesStore.subscribe(updated => setCustomServices([...updated]));
    return unsub;
  }, []);

  const toggleService = (name: string) => {
    if (name === "HOTEL") {
      const next = !selectedServices["HOTEL"];
      setSelectedServices(prev => ({ ...prev, HOTEL: next }));
      if (next && !hotelConfig) setShowHotelModal(true);
      if (!next) setHotelConfig(null);
    } else {
      setSelectedServices(prev => ({ ...prev, [name]: !prev[name] }));
    }
  };

  const handleHotelConfirm = (data: { stayType: StayType; hotels?: HotelEntry[]; cityGroups?: CityGroup[] }) => {
    setHotelConfig(data);
    setSelectedServices(prev => ({ ...prev, HOTEL: true }));
    setShowHotelModal(false);
  };

  const adjustPax = (type: "adults" | "children" | "infants", delta: number) => {
    setPax(prev => ({
      ...prev,
      [type]: Math.max(type === "adults" ? 1 : 0, (prev[type] || 0) + delta)
    }));
  };

  const handleSubmit = async () => {
    const ref = await enquiriesDb.generateReference();
    setBookingRef(ref);
    // Save the enquiry to Supabase
    const services: string[] = []
    if (selectedServices.desert) services.push('desert')
    if (selectedServices.airportTransfer) services.push('airportTransfer')
    if (selectedServices.visa) services.push('visa')
    if (selectedServices.attractions) services.push('attractions')
    if (selectedServices.oktb) services.push('oktb')
    customServices.forEach(cs => { if (selectedServices[cs.id]) services.push(cs.id) })
    
    await enquiriesDb.create({
      reference: ref,
      agent_name: agentName || 'Direct',
      adult_count: paxDetails.adults,
      child_count: paxDetails.children,
      infant_count: paxDetails.infants,
      check_in: hotelConfig?.checkIn || '',
      check_out: hotelConfig?.checkOut || '',
      destination: 'Dubai',
      status: 'New',
      services,
      hotel_data: hotelConfig,
      requirements: { specialRequests, services: selectedServices },
      created_by: 'system',
    })
    setSubmitted(true);
  };

  const getHotelSummary = () => {
    if (!hotelConfig) return null;
    const { stayType, hotels, cityGroups } = hotelConfig;
    if (stayType === "single" && hotels?.[0]) {
      const h = hotels[0];
      return `${h.city} — ${h.nights} nights — ${h.category} — ${h.meal}${h.preferredHotel ? ` (${h.preferredHotel})` : ""}`;
    }
    if (stayType === "multi-hotel" && hotels) {
      return `${hotels[0]?.city} — ${hotels.length} hotels — ${hotels.reduce((s, h) => s + h.nights, 0)} nights total`;
    }
    if (stayType === "multi-city" && cityGroups) {
      return `${cityGroups.length} cities — ${cityGroups.reduce((s, g) => s + g.hotels.length, 0)} hotels — ${cityGroups.reduce((s, g) => s + g.hotels.reduce((hs, h) => hs + h.nights, 0), 0)} nights`;
    }
    return null;
  };

  // ── SUBMITTED ──
  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-1">Enquiry Submitted!</h2>
          <p className="text-gray-500 text-sm mb-6">Your enquiry has been saved successfully</p>
          <div className="bg-amber-50 border-2 border-amber-300 rounded-xl px-6 py-4 mb-6 inline-block">
            <p className="text-xs text-amber-600 font-semibold uppercase tracking-wider mb-1">Enquiry Reference</p>
            <p className="text-3xl font-black text-amber-700">{bookingRef}</p>
          </div>
          <div className="text-sm text-gray-600 space-y-1 mb-8">
            <p><span className="font-medium">Guest:</span> {guestName}</p>
            <p><span className="font-medium">Agent:</span> {AGENTS.find(a => a.id === parseInt(agentId))?.name || "—"}</p>
            <p><span className="font-medium">Pax:</span> {pax.adults} Adults, {pax.children} Children, {pax.infants} Infants</p>
            <p><span className="font-medium">Dates:</span> {checkIn} → {checkOut}</p>
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={() => navigate("/bookings")} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors">
              View All Enquiries
            </button>
            <button onClick={() => { setSubmitted(false); setGuestName(""); setAgentId(""); setHotelConfig(null); setSelectedServices({}); }} className="w-full py-3 border border-gray-300 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors">
              Create New Enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── MAIN FORM ──
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-800">New Enquiry</h1>
          <p className="text-xs text-gray-500">Fill in details to generate a quote automatically</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => navigate("/bookings")} className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={handleSubmit} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-md shadow-blue-500/20 transition-colors">
            Save Enquiry
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6 space-y-6">

        {/* ── GUEST INFORMATION ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-700 to-slate-600 px-5 py-3">
            <h2 className="text-white font-bold text-sm tracking-wide">GUEST INFORMATION</h2>
          </div>
          <div className="p-5 grid grid-cols-2 gap-4">
            {/* Agent */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Select Agent Name <span className="text-red-500">*</span></label>
              <div className="relative">
                <select value={agentId} onChange={e => setAgentId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 appearance-none pr-8">
                  <option value="">Select Agent</option>
                  {AGENTS.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Guest Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Guest Name <span className="text-red-500">*</span></label>
              <input type="text" value={guestName} onChange={e => setGuestName(e.target.value)}
                placeholder="Enter guest full name"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            {/* PAX */}
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">No. of Pax</label>
              <div className="grid grid-cols-3 gap-3">
                {(["adults", "children", "infants"] as const).map(type => (
                  <div key={type} className="flex items-center justify-between border border-gray-300 rounded-lg px-3 py-2">
                    <span className="text-xs font-medium text-gray-600 capitalize">{type}</span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => adjustPax(type, -1)} className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
                        <Minus className="w-3 h-3 text-gray-600" />
                      </button>
                      <span className="w-6 text-center font-bold text-sm text-gray-800">{pax[type]}</span>
                      <button onClick={() => adjustPax(type, 1)} className="w-6 h-6 bg-blue-100 hover:bg-blue-200 rounded-full flex items-center justify-center transition-colors">
                        <Plus className="w-3 h-3 text-blue-600" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Check In */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Check In</label>
              <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            {/* Check Out */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Check Out</label>
              <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
            </div>

            {/* Country */}
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Country</label>
              <div className="relative">
                <select value={country} onChange={e => setCountry(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 appearance-none pr-8">
                  <option value="">Select Country</option>
                  {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* ── TRIP DETAILS / SERVICES REQUIRED ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-700 to-slate-600 px-5 py-3">
            <h2 className="text-white font-bold text-sm tracking-wide">TRIP DETAILS / SERVICES REQUIRED</h2>
          </div>
          <div className="p-5">
            <p className="text-xs text-gray-500 mb-4">Select the required services for this booking</p>

            {/* DEFAULT SERVICES — VERTICAL */}
            <div className="space-y-2 mb-4">
              {DEFAULT_SERVICES.map(service => {
                const Icon = service.icon;
                const isSelected = selectedServices[service.name] || false;
                const bgClass = SERVICE_COLOR_MAP[service.color] || "bg-blue-600";
                const isHotel = service.name === "HOTEL";

                return (
                  <div key={service.name}>
                    {/* Service Row */}
                    <div
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all select-none ${
                        isSelected ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                      onClick={() => toggleService(service.name)}
                    >
                      <div className={`w-8 h-8 ${bgClass} rounded-lg flex items-center justify-center shrink-0`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <span className={`text-sm font-semibold flex-1 ${isSelected ? "text-blue-700" : "text-gray-700"}`}>
                        {service.name}
                      </span>
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                        isSelected ? "bg-blue-600 border-blue-600" : "border-gray-300"
                      }`}>
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </div>

                    {/* HOTEL EXPANDED — Shows configure button + summary */}
                    {isHotel && isSelected && (
                      <div className="ml-11 mt-2 mb-1">
                        {hotelConfig ? (
                          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Check className="w-4 h-4 text-green-600" />
                                <span className="text-xs font-bold text-blue-700 uppercase">
                                  {hotelConfig.stayType === "single" ? "Single Hotel" : hotelConfig.stayType === "multi-hotel" ? "Multiple Hotels (Same City)" : "Multiple Cities"}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600">{getHotelSummary()}</p>
                            </div>
                            <button
                              onClick={e => { e.stopPropagation(); setShowHotelModal(true); }}
                              className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium border border-blue-300 rounded-lg px-2 py-1 hover:bg-blue-100 transition-colors shrink-0"
                            >
                              <Edit2 className="w-3 h-3" /> Edit
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={e => { e.stopPropagation(); setShowHotelModal(true); }}
                            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
                          >
                            <Hotel className="w-4 h-4" />
                            Configure Hotel Options
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* CUSTOM SERVICES */}
            {customServices.length > 0 && (
              <div className="mt-4 pt-4 border-t border-dashed border-gray-300">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <span className="w-4 h-px bg-gray-300 inline-block" />
                  Additional Services
                  <span className="w-4 h-px bg-gray-300 inline-block" />
                </p>
                <div className="space-y-2">
                  {customServices.map(service => {
                    const Icon = ICON_MAP[service.icon] || Package;
                    const isSelected = selectedCustomServices[service.id] || false;
                    const bgClass = SERVICE_COLOR_MAP[service.color] || "bg-blue-600";
                    return (
                      <div key={service.id}>
                        <div
                          className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                            isSelected ? "border-purple-400 bg-purple-50" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                          }`}
                          onClick={() => setSelectedCustomServices(prev => ({ ...prev, [service.id]: !prev[service.id] }))}
                        >
                          <div className={`w-8 h-8 ${bgClass} rounded-lg flex items-center justify-center shrink-0`}>
                            <Icon className="w-4 h-4 text-white" />
                          </div>
                          <span className={`text-sm font-semibold flex-1 ${isSelected ? "text-purple-700" : "text-gray-700"}`}>
                            {service.name.toUpperCase()}
                          </span>
                          <span className="text-xs text-purple-500 font-medium bg-purple-50 border border-purple-200 rounded px-1.5 py-0.5">Custom</span>
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            isSelected ? "bg-purple-600 border-purple-600" : "border-gray-300"
                          }`}>
                            {isSelected && <Check className="w-3 h-3 text-white" />}
                          </div>
                        </div>
                        {isSelected && (
                          <div className="ml-11 mt-2 mb-1">
                            <textarea
                              rows={2}
                              value={customNotes[service.id] || ""}
                              onChange={e => setCustomNotes(prev => ({ ...prev, [service.id]: e.target.value }))}
                              placeholder="Notes or special requirements..."
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── SUBMIT ── */}
        <div className="flex gap-3 justify-end pb-8">
          <button onClick={() => navigate("/bookings")} className="px-6 py-3 border border-gray-300 text-gray-600 rounded-xl font-medium hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={handleSubmit} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-colors flex items-center gap-2">
            <Check className="w-5 h-5" />
            Save Enquiry
          </button>
        </div>
      </div>

      {/* HOTEL MODAL */}
      {showHotelModal && (
        <HotelModal
          onClose={() => {
            setShowHotelModal(false);
            if (!hotelConfig) setSelectedServices(prev => ({ ...prev, HOTEL: false }));
          }}
          onConfirm={handleHotelConfirm}
          existing={hotelConfig || undefined}
          globalAdults={pax.adults}
          globalChildren={pax.children}
          globalCheckin={checkIn}
          globalCheckout={checkOut}
        />
      )}
    </div>
  );
}
