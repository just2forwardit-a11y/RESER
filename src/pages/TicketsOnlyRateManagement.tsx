import RateSpreadsheet, { ColumnDef, RowData } from '../components/RateSpreadsheet';

const defaultColumns: ColumnDef[] = [
  { key: 'ticketName', label: 'Ticket / Event Name', width: 220, type: 'dropdown', options: ['Desert Safari - Standard', 'Desert Safari - Premium', 'Desert Safari - VIP', 'Dhow Cruise Marina', 'Dhow Cruise Creek', 'Dhow Cruise Abu Dhabi', 'City Tour Dubai', 'City Tour Abu Dhabi', 'Dubai Marina Yacht', 'Speed Boat Tour', 'Hot Air Balloon', 'Helicopter Tour', 'Skydiving Palm', 'Jet Ski Rental', 'Parasailing', 'Scuba Diving', 'Deep Sea Fishing', 'Musandam Trip', 'Hatta Mountain Tour', 'Abu Dhabi City Tour', 'Dubai by Night Tour', 'Shopping Tour', 'Expo City Visit', 'La Perle Show', 'Dinner in the Sky', 'Ski Dubai Snow Park', 'Ski Dubai Slope Session'], visible: true },
  { key: 'category', label: 'Category', width: 140, type: 'dropdown', options: ['Desert Experience', 'Cruise', 'City Tour', 'Water Sports', 'Adventure', 'Air Experience', 'Cultural Tour', 'Shopping Tour', 'Night Tour', 'Day Trip', 'Show / Entertainment', 'Sports'], visible: true },
  { key: 'ticketType', label: 'Ticket Type', width: 130, type: 'dropdown', options: ['Standard', 'Premium', 'VIP', 'Private', 'Group', 'Couple', 'Family Package', 'Combo'], visible: true },
  { key: 'adultRate', label: 'Adult Rate', width: 100, type: 'number', visible: true },
  { key: 'childRate', label: 'Child Rate', width: 100, type: 'number', visible: true },
  { key: 'infantRate', label: 'Infant Rate', width: 100, type: 'number', visible: true },
  { key: 'childFreeAge', label: 'Child Free Age', width: 120, type: 'number', visible: true },
  { key: 'childMaxAge', label: 'Child Max Age', width: 120, type: 'number', visible: true },
  { key: 'maxPax', label: 'Max Pax', width: 90, type: 'number', visible: true },
  { key: 'minPax', label: 'Min Pax', width: 90, type: 'number', visible: true },
  { key: 'duration', label: 'Duration', width: 130, type: 'dropdown', options: ['1 Hour', '2 Hours', '3 Hours', '4 Hours', '5 Hours', '6 Hours', 'Half Day (4-5hrs)', 'Full Day (8-10hrs)', '30 Minutes', '45 Minutes', '90 Minutes'], visible: true },
  { key: 'timing', label: 'Timing', width: 130, type: 'dropdown', options: ['Morning (6AM-12PM)', 'Afternoon (12PM-4PM)', 'Evening (4PM-8PM)', 'Night (8PM-12AM)', 'Sunrise', 'Sunset', 'Any Time', 'Multiple Slots'], visible: true },
  { key: 'includesPickup', label: 'Includes Pickup', width: 130, type: 'dropdown', options: ['Yes - SIC', 'Yes - Private', 'No', 'Optional Add-on', 'Hotel Lobby Only'], visible: true },
  { key: 'includesMeal', label: 'Includes Meal', width: 130, type: 'dropdown', options: ['Yes - BBQ Dinner', 'Yes - Lunch', 'Yes - Breakfast', 'Yes - Dinner', 'Yes - Buffet', 'Snacks & Drinks', 'No', 'Optional Add-on'], visible: true },
  { key: 'daysAvailable', label: 'Days Available', width: 140, type: 'dropdown', options: ['Daily', 'Weekdays Only', 'Weekends Only', 'Mon-Wed-Fri', 'Tue-Thu-Sat', 'Friday Only', 'Saturday Only', 'Except Friday'], visible: true },
  { key: 'from', label: 'Valid From', width: 130, type: 'date', visible: true },
  { key: 'to', label: 'Valid To', width: 130, type: 'date', visible: true },
  { key: 'blackoutDates', label: 'Blackout Dates', width: 140, type: 'text', visible: true },
  { key: 'source', label: 'Source', width: 120, type: 'dropdown', options: ['Contract', 'Supplier', 'Direct', 'API', 'Excel', 'Google Sheet', 'Online Portal'], visible: true },
  { key: 'priority', label: 'Priority', width: 110, type: 'dropdown', options: ['Normal', 'Preferred', 'Backup', 'Promo'], visible: true },
];

const sampleData: RowData[] = [
  { id: '1', ticketName: 'Desert Safari - Standard', category: 'Desert Experience', ticketType: 'Standard', adultRate: '120', childRate: '80', infantRate: '0', childFreeAge: '3', childMaxAge: '11', maxPax: '30', minPax: '2', duration: 'Half Day (4-5hrs)', timing: 'Afternoon (12PM-4PM)', includesPickup: 'Yes - SIC', includesMeal: 'Yes - BBQ Dinner', daysAvailable: 'Daily', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Contract', priority: 'Preferred' },
  { id: '2', ticketName: 'Desert Safari - VIP', category: 'Desert Experience', ticketType: 'VIP', adultRate: '350', childRate: '250', infantRate: '0', childFreeAge: '3', childMaxAge: '11', maxPax: '6', minPax: '2', duration: 'Half Day (4-5hrs)', timing: 'Afternoon (12PM-4PM)', includesPickup: 'Yes - Private', includesMeal: 'Yes - BBQ Dinner', daysAvailable: 'Daily', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Contract', priority: 'Preferred' },
  { id: '3', ticketName: 'Dhow Cruise Marina', category: 'Cruise', ticketType: 'Standard', adultRate: '99', childRate: '69', infantRate: '0', childFreeAge: '2', childMaxAge: '11', maxPax: '100', minPax: '1', duration: '2 Hours', timing: 'Night (8PM-12AM)', includesPickup: 'Optional Add-on', includesMeal: 'Yes - Buffet', daysAvailable: 'Daily', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Contract', priority: 'Preferred' },
  { id: '4', ticketName: 'City Tour Dubai', category: 'City Tour', ticketType: 'Standard', adultRate: '150', childRate: '100', infantRate: '0', childFreeAge: '3', childMaxAge: '12', maxPax: '14', minPax: '2', duration: 'Half Day (4-5hrs)', timing: 'Morning (6AM-12PM)', includesPickup: 'Yes - SIC', includesMeal: 'No', daysAvailable: 'Daily', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Contract', priority: 'Normal' },
  { id: '5', ticketName: 'Hot Air Balloon', category: 'Air Experience', ticketType: 'Standard', adultRate: '950', childRate: '650', infantRate: '0', childFreeAge: '5', childMaxAge: '11', maxPax: '24', minPax: '1', duration: '4 Hours', timing: 'Sunrise', includesPickup: 'Yes - SIC', includesMeal: 'Yes - Breakfast', daysAvailable: 'Daily', from: '2025-10-01', to: '2026-05-31', blackoutDates: 'Weather dependent', source: 'Direct', priority: 'Preferred' },
  { id: '6', ticketName: 'Dubai Marina Yacht', category: 'Water Sports', ticketType: 'Private', adultRate: '0', childRate: '0', infantRate: '0', childFreeAge: '2', childMaxAge: '12', maxPax: '10', minPax: '1', duration: '2 Hours', timing: 'Any Time', includesPickup: 'No', includesMeal: 'Snacks & Drinks', daysAvailable: 'Daily', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Supplier', priority: 'Normal' },
  { id: '7', ticketName: 'Musandam Trip', category: 'Day Trip', ticketType: 'Standard', adultRate: '250', childRate: '180', infantRate: '0', childFreeAge: '3', childMaxAge: '11', maxPax: '20', minPax: '4', duration: 'Full Day (8-10hrs)', timing: 'Morning (6AM-12PM)', includesPickup: 'Yes - SIC', includesMeal: 'Yes - Lunch', daysAvailable: 'Except Friday', from: '2025-01-01', to: '2025-12-31', blackoutDates: 'Ramadan', source: 'Supplier', priority: 'Normal' },
  { id: '8', ticketName: 'Helicopter Tour', category: 'Air Experience', ticketType: 'Standard', adultRate: '650', childRate: '650', infantRate: '0', childFreeAge: '2', childMaxAge: '12', maxPax: '5', minPax: '1', duration: '30 Minutes', timing: 'Any Time', includesPickup: 'No', includesMeal: 'No', daysAvailable: 'Daily', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Direct', priority: 'Preferred' },
];

export default function TicketsOnlyRateManagement() {
  return (
    <RateSpreadsheet
      title="TICKETS - ONLY RATE MANAGEMENT"
      titleIcon="🎫"
      titleColor="from-pink-500 to-pink-600"
      columns={defaultColumns}
      sampleData={sampleData}
    />
  );
}
