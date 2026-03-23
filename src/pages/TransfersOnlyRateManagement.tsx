import RateSpreadsheet, { ColumnDef, RowData } from '../components/RateSpreadsheet';

const defaultColumns: ColumnDef[] = [
  { key: 'pickupLocation', label: 'Pickup Location', width: 200, type: 'dropdown', options: ['Any Hotel Dubai', 'Any Hotel Abu Dhabi', 'Any Hotel Sharjah', 'Marina', 'Downtown Dubai', 'Palm Jumeirah', 'JBR', 'Business Bay', 'Deira', 'Bur Dubai', 'Al Barsha', 'Jumeirah', 'DIFC', 'Dubai Silicon Oasis', 'Sports City', 'JLT', 'Dubai Hills', 'MBR City', 'Motor City', 'Discovery Gardens', 'Abu Dhabi City', 'Yas Island', 'Saadiyat Island', 'Al Ain', 'Sharjah City', 'Ajman City', 'RAK City', 'Fujairah City'], visible: true },
  { key: 'dropoffLocation', label: 'Drop-off Location', width: 200, type: 'dropdown', options: ['Any Hotel Dubai', 'Any Hotel Abu Dhabi', 'Any Hotel Sharjah', 'Marina', 'Downtown Dubai', 'Palm Jumeirah', 'JBR', 'Business Bay', 'Deira', 'Bur Dubai', 'Al Barsha', 'Jumeirah', 'DIFC', 'Dubai Mall', 'Mall of the Emirates', 'Ibn Battuta Mall', 'Global Village', 'Miracle Garden', 'Abu Dhabi City', 'Yas Island', 'Saadiyat Island', 'Al Ain', 'Sharjah City', 'Ajman City', 'RAK City', 'Fujairah City', 'Hatta', 'Musandam'], visible: true },
  { key: 'vehicleType', label: 'Vehicle Type', width: 160, type: 'dropdown', options: ['Sedan (4 Seater)', 'SUV / 4x4 (6 Seater)', 'Van (7 Seater)', 'Minibus (14 Seater)', 'Coaster (22 Seater)', 'Bus (35 Seater)', 'Bus (50 Seater)', 'Luxury Sedan', 'Luxury SUV', 'Limousine', 'Stretch Limousine', 'Sports Car'], visible: true },
  { key: 'adultRate', label: 'Adult Rate', width: 100, type: 'number', visible: true },
  { key: 'childRate', label: 'Child Rate', width: 100, type: 'number', visible: true },
  { key: 'infantRate', label: 'Infant Rate', width: 100, type: 'number', visible: true },
  { key: 'maxAdults', label: 'Max Adults', width: 100, type: 'number', visible: true },
  { key: 'maxChildren', label: 'Max Children', width: 110, type: 'number', visible: true },
  { key: 'maxInfants', label: 'Max Infants', width: 100, type: 'number', visible: true },
  { key: 'perVehicleRate', label: 'Per Vehicle Rate', width: 130, type: 'number', visible: true },
  { key: 'rateType', label: 'Rate Type', width: 120, type: 'dropdown', options: ['Per Person', 'Per Vehicle', 'Per Trip'], visible: true },
  { key: 'tripType', label: 'Trip Type', width: 130, type: 'dropdown', options: ['One Way', 'Round Trip', 'Hourly (Min 4hrs)', 'Hourly (Min 8hrs)', 'Full Day (10hrs)', 'Full Day (12hrs)', 'Disposal'], visible: true },
  { key: 'waitingCharge', label: 'Waiting Charge/Hr', width: 150, type: 'number', visible: true },
  { key: 'nightSurcharge', label: 'Night Surcharge', width: 130, type: 'number', visible: true },
  { key: 'luggageCapacity', label: 'Luggage Capacity', width: 130, type: 'dropdown', options: ['2 Bags', '3 Bags', '5 Bags', '8 Bags', '10+ Bags', 'Unlimited'], visible: true },
  { key: 'childSeat', label: 'Child Seat', width: 110, type: 'dropdown', options: ['Available (Free)', 'Available (Paid)', 'Not Available', 'On Request'], visible: true },
  { key: 'from', label: 'Valid From', width: 130, type: 'date', visible: true },
  { key: 'to', label: 'Valid To', width: 130, type: 'date', visible: true },
  { key: 'source', label: 'Source', width: 120, type: 'dropdown', options: ['Contract', 'Supplier', 'Direct', 'API', 'Excel', 'Google Sheet'], visible: true },
  { key: 'priority', label: 'Priority', width: 110, type: 'dropdown', options: ['Normal', 'Preferred', 'Backup', 'Promo'], visible: true },
];

const sampleData: RowData[] = [
  { id: '1', pickupLocation: 'Any Hotel Dubai', dropoffLocation: 'Abu Dhabi City', vehicleType: 'Sedan (4 Seater)', adultRate: '150', childRate: '100', infantRate: '0', maxAdults: '3', maxChildren: '2', maxInfants: '1', perVehicleRate: '400', rateType: 'Per Vehicle', tripType: 'One Way', waitingCharge: '50', nightSurcharge: '80', luggageCapacity: '3 Bags', childSeat: 'Available (Free)', from: '2025-01-01', to: '2025-12-31', source: 'Contract', priority: 'Preferred' },
  { id: '2', pickupLocation: 'Any Hotel Dubai', dropoffLocation: 'Abu Dhabi City', vehicleType: 'SUV / 4x4 (6 Seater)', adultRate: '120', childRate: '80', infantRate: '0', maxAdults: '5', maxChildren: '3', maxInfants: '2', perVehicleRate: '550', rateType: 'Per Vehicle', tripType: 'One Way', waitingCharge: '60', nightSurcharge: '100', luggageCapacity: '5 Bags', childSeat: 'Available (Free)', from: '2025-01-01', to: '2025-12-31', source: 'Contract', priority: 'Preferred' },
  { id: '3', pickupLocation: 'Any Hotel Dubai', dropoffLocation: 'Sharjah City', vehicleType: 'Sedan (4 Seater)', adultRate: '80', childRate: '50', infantRate: '0', maxAdults: '3', maxChildren: '2', maxInfants: '1', perVehicleRate: '200', rateType: 'Per Vehicle', tripType: 'One Way', waitingCharge: '40', nightSurcharge: '50', luggageCapacity: '3 Bags', childSeat: 'Available (Paid)', from: '2025-01-01', to: '2025-12-31', source: 'Supplier', priority: 'Normal' },
  { id: '4', pickupLocation: 'Any Hotel Dubai', dropoffLocation: 'Any Hotel Dubai', vehicleType: 'Luxury Sedan', adultRate: '0', childRate: '0', infantRate: '0', maxAdults: '3', maxChildren: '1', maxInfants: '1', perVehicleRate: '350', rateType: 'Per Vehicle', tripType: 'Hourly (Min 4hrs)', waitingCharge: '0', nightSurcharge: '100', luggageCapacity: '3 Bags', childSeat: 'On Request', from: '2025-01-01', to: '2025-12-31', source: 'Direct', priority: 'Preferred' },
  { id: '5', pickupLocation: 'Any Hotel Dubai', dropoffLocation: 'Al Ain', vehicleType: 'Van (7 Seater)', adultRate: '100', childRate: '60', infantRate: '0', maxAdults: '6', maxChildren: '3', maxInfants: '2', perVehicleRate: '650', rateType: 'Per Vehicle', tripType: 'Round Trip', waitingCharge: '50', nightSurcharge: '80', luggageCapacity: '5 Bags', childSeat: 'Available (Free)', from: '2025-01-01', to: '2025-12-31', source: 'Contract', priority: 'Normal' },
  { id: '6', pickupLocation: 'Any Hotel Dubai', dropoffLocation: 'Hatta', vehicleType: 'SUV / 4x4 (6 Seater)', adultRate: '130', childRate: '80', infantRate: '0', maxAdults: '5', maxChildren: '3', maxInfants: '1', perVehicleRate: '700', rateType: 'Per Vehicle', tripType: 'Full Day (10hrs)', waitingCharge: '60', nightSurcharge: '100', luggageCapacity: '5 Bags', childSeat: 'Available (Free)', from: '2025-01-01', to: '2025-12-31', source: 'Supplier', priority: 'Normal' },
];

export default function TransfersOnlyRateManagement() {
  return (
    <RateSpreadsheet
      title="TRANSFERS - ONLY RATE MANAGEMENT"
      titleIcon="🚗"
      titleColor="from-red-500 to-red-600"
      columns={defaultColumns}
      sampleData={sampleData}
    />
  );
}
