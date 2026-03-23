import RateSpreadsheet, { ColumnDef, RowData } from '../components/RateSpreadsheet';

const defaultColumns: ColumnDef[] = [
  { key: 'attractionName', label: 'Attraction Name', width: 200, type: 'dropdown', options: ['Burj Khalifa - At The Top', 'Burj Khalifa - Sky (148+125)', 'Dubai Frame', 'Dubai Aquarium & Underwater Zoo', 'IMG Worlds of Adventure', 'Legoland Dubai', 'Motiongate Dubai', 'Wild Wadi Waterpark', 'Aquaventure Waterpark', 'Dubai Garden Glow', 'Global Village', 'Miracle Garden', 'Museum of the Future', 'Dubai Safari Park', 'AYA Experience', 'Madame Tussauds Dubai', 'Sky Views Observatory', 'Lost Chambers Aquarium', 'Dubai Dolphinarium', 'Ferrari World Abu Dhabi', 'Warner Bros World', 'Yas Waterworld', 'Louvre Abu Dhabi', 'Sea World Abu Dhabi', 'Jebel Jais Flight (RAK)'], visible: true },
  { key: 'category', label: 'Category', width: 140, type: 'dropdown', options: ['Theme Park', 'Water Park', 'Observatory', 'Museum', 'Aquarium', 'Entertainment', 'Adventure', 'Cultural', 'Nature', 'Family'], visible: true },
  { key: 'ticketType', label: 'Ticket Type', width: 140, type: 'dropdown', options: ['General Admission', 'VIP', 'Fast Track', 'Combo', 'Annual Pass', 'Group (10+)', 'Private', 'Premium', 'Silver', 'Gold', 'Platinum'], visible: true },
  { key: 'adultRate', label: 'Adult Rate', width: 100, type: 'number', visible: true },
  { key: 'childRate', label: 'Child Rate', width: 100, type: 'number', visible: true },
  { key: 'infantRate', label: 'Infant Rate', width: 100, type: 'number', visible: true },
  { key: 'childFreeAge', label: 'Child Free Age', width: 120, type: 'number', visible: true },
  { key: 'childMaxAge', label: 'Child Max Age', width: 120, type: 'number', visible: true },
  { key: 'maxPax', label: 'Max Pax', width: 80, type: 'number', visible: true },
  { key: 'duration', label: 'Duration', width: 120, type: 'dropdown', options: ['1 Hour', '2 Hours', '3 Hours', '4 Hours', 'Half Day', 'Full Day', 'Flexible', 'Unlimited'], visible: true },
  { key: 'timing', label: 'Timing / Slot', width: 130, type: 'dropdown', options: ['Morning', 'Afternoon', 'Evening', 'Night', 'Any Time', '9:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM'], visible: true },
  { key: 'includesTransfer', label: 'Includes Transfer', width: 140, type: 'dropdown', options: ['Yes - SIC', 'Yes - Private', 'No', 'Optional Add-on'], visible: true },
  { key: 'includesMeal', label: 'Includes Meal', width: 120, type: 'dropdown', options: ['Yes', 'No', 'Optional Add-on', 'Snacks Only'], visible: true },
  { key: 'location', label: 'Location', width: 120, type: 'dropdown', options: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ras Al Khaimah', 'Fujairah', 'Ajman'], visible: true },
  { key: 'from', label: 'Valid From', width: 130, type: 'date', visible: true },
  { key: 'to', label: 'Valid To', width: 130, type: 'date', visible: true },
  { key: 'blackoutDates', label: 'Blackout Dates', width: 140, type: 'text', visible: true },
  { key: 'source', label: 'Source', width: 120, type: 'dropdown', options: ['Contract', 'Supplier', 'Direct', 'API', 'Excel', 'Google Sheet', 'Online Portal'], visible: true },
  { key: 'priority', label: 'Priority', width: 110, type: 'dropdown', options: ['Normal', 'Preferred', 'Backup', 'Promo'], visible: true },
];

const sampleData: RowData[] = [
  { id: '1', attractionName: 'Burj Khalifa - At The Top', category: 'Observatory', ticketType: 'General Admission', adultRate: '169', childRate: '135', infantRate: '0', childFreeAge: '3', childMaxAge: '12', maxPax: '20', duration: 'Flexible', timing: 'Any Time', includesTransfer: 'No', includesMeal: 'No', location: 'Dubai', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Contract', priority: 'Preferred' },
  { id: '2', attractionName: 'Burj Khalifa - Sky (148+125)', category: 'Observatory', ticketType: 'Premium', adultRate: '399', childRate: '399', infantRate: '0', childFreeAge: '3', childMaxAge: '12', maxPax: '15', duration: 'Flexible', timing: 'Any Time', includesTransfer: 'No', includesMeal: 'Yes', location: 'Dubai', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Contract', priority: 'Preferred' },
  { id: '3', attractionName: 'Dubai Frame', category: 'Observatory', ticketType: 'General Admission', adultRate: '50', childRate: '25', infantRate: '0', childFreeAge: '3', childMaxAge: '12', maxPax: '30', duration: '1 Hour', timing: 'Any Time', includesTransfer: 'No', includesMeal: 'No', location: 'Dubai', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Direct', priority: 'Normal' },
  { id: '4', attractionName: 'IMG Worlds of Adventure', category: 'Theme Park', ticketType: 'General Admission', adultRate: '349', childRate: '349', infantRate: '0', childFreeAge: '2', childMaxAge: '12', maxPax: '50', duration: 'Full Day', timing: 'Any Time', includesTransfer: 'No', includesMeal: 'No', location: 'Dubai', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Supplier', priority: 'Normal' },
  { id: '5', attractionName: 'Aquaventure Waterpark', category: 'Water Park', ticketType: 'General Admission', adultRate: '320', childRate: '260', infantRate: '0', childFreeAge: '2', childMaxAge: '11', maxPax: '40', duration: 'Full Day', timing: 'Any Time', includesTransfer: 'Optional Add-on', includesMeal: 'No', location: 'Dubai', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Contract', priority: 'Preferred' },
  { id: '6', attractionName: 'Ferrari World Abu Dhabi', category: 'Theme Park', ticketType: 'General Admission', adultRate: '310', childRate: '230', infantRate: '0', childFreeAge: '3', childMaxAge: '12', maxPax: '40', duration: 'Full Day', timing: 'Any Time', includesTransfer: 'Yes - SIC', includesMeal: 'No', location: 'Abu Dhabi', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Supplier', priority: 'Normal' },
  { id: '7', attractionName: 'Museum of the Future', category: 'Museum', ticketType: 'General Admission', adultRate: '149', childRate: '149', infantRate: '0', childFreeAge: '3', childMaxAge: '12', maxPax: '25', duration: '2 Hours', timing: 'Morning', includesTransfer: 'No', includesMeal: 'No', location: 'Dubai', from: '2025-01-01', to: '2025-12-31', blackoutDates: '', source: 'Direct', priority: 'Preferred' },
  { id: '8', attractionName: 'Global Village', category: 'Entertainment', ticketType: 'General Admission', adultRate: '25', childRate: '15', infantRate: '0', childFreeAge: '3', childMaxAge: '12', maxPax: '100', duration: 'Flexible', timing: 'Evening', includesTransfer: 'Optional Add-on', includesMeal: 'No', location: 'Dubai', from: '2025-10-01', to: '2026-04-30', blackoutDates: 'Dec 31', source: 'Direct', priority: 'Normal' },
];

export default function AttractionsRateManagement() {
  return (
    <RateSpreadsheet
      title="ATTRACTIONS RATE MANAGEMENT"
      titleIcon="🎢"
      titleColor="from-purple-600 to-purple-700"
      columns={defaultColumns}
      sampleData={sampleData}
    />
  );
}
