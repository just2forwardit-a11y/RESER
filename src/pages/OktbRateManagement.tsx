import RateSpreadsheet, { ColumnDef, RowData } from '../components/RateSpreadsheet';

const defaultColumns: ColumnDef[] = [
  { key: 'permitType', label: 'OKTB Permit Type', width: 200, type: 'dropdown', options: ['OK to Board - Standard', 'OK to Board - Express', 'OK to Board - VIP', 'Pre-Approval', 'Change of Status', 'Visa Extension', 'OKTB with Insurance', 'OKTB Group (10+)', 'OKTB Corporate'], visible: true },
  { key: 'nationality', label: 'Nationality', width: 150, type: 'dropdown', options: ['All Nationalities', 'Indian', 'Pakistani', 'Bangladeshi', 'Filipino', 'Sri Lankan', 'Nepalese', 'Egyptian', 'Nigerian', 'Chinese', 'Russian', 'CIS Countries', 'African Countries', 'Asian Countries'], visible: true },
  { key: 'airline', label: 'Airline', width: 150, type: 'dropdown', options: ['Any Airline', 'Emirates', 'Flydubai', 'Air Arabia', 'Etihad', 'IndiGo', 'Air India', 'SpiceJet', 'PIA', 'Biman Bangladesh', 'Cebu Pacific', 'SriLankan Airlines', 'Other'], visible: true },
  { key: 'processingTime', label: 'Processing Time', width: 140, type: 'dropdown', options: ['4 Hours', '8 Hours', '12 Hours', '24 Hours', '48 Hours', '72 Hours', 'Same Day'], visible: true },
  { key: 'adultRate', label: 'Adult Rate', width: 100, type: 'number', visible: true },
  { key: 'childRate', label: 'Child Rate', width: 100, type: 'number', visible: true },
  { key: 'infantRate', label: 'Infant Rate', width: 100, type: 'number', visible: true },
  { key: 'serviceFee', label: 'Service Fee', width: 100, type: 'number', visible: true },
  { key: 'urgentFee', label: 'Urgent/Express Fee', width: 140, type: 'number', visible: true },
  { key: 'validityDays', label: 'Validity (Days)', width: 120, type: 'number', visible: true },
  { key: 'documentsRequired', label: 'Documents Required', width: 180, type: 'dropdown', options: ['Passport Copy', 'Passport + Photo', 'Passport + Photo + Ticket', 'Passport + Visa Copy', 'Full Documentation'], visible: true },
  { key: 'linkedVisa', label: 'Linked Visa Type', width: 150, type: 'dropdown', options: ['None', '14 Days Visa', '30 Days Visa', '60 Days Visa', '90 Days Visa', 'Transit Visa'], visible: true },
  { key: 'from', label: 'Valid From', width: 130, type: 'date', visible: true },
  { key: 'to', label: 'Valid To', width: 130, type: 'date', visible: true },
  { key: 'source', label: 'Source', width: 120, type: 'dropdown', options: ['Contract', 'Supplier', 'Direct', 'API', 'Excel', 'Google Sheet', 'Airline Portal'], visible: true },
  { key: 'priority', label: 'Priority', width: 110, type: 'dropdown', options: ['Normal', 'Preferred', 'Backup', 'Promo'], visible: true },
];

const sampleData: RowData[] = [
  { id: '1', permitType: 'OK to Board - Standard', nationality: 'Indian', airline: 'Any Airline', processingTime: '24 Hours', adultRate: '150', childRate: '150', infantRate: '0', serviceFee: '30', urgentFee: '100', validityDays: '30', documentsRequired: 'Passport Copy', linkedVisa: '30 Days Visa', from: '2025-01-01', to: '2025-12-31', source: 'Contract', priority: 'Preferred' },
  { id: '2', permitType: 'OK to Board - Express', nationality: 'Indian', airline: 'Emirates', processingTime: '4 Hours', adultRate: '250', childRate: '250', infantRate: '0', serviceFee: '50', urgentFee: '0', validityDays: '30', documentsRequired: 'Passport + Photo', linkedVisa: '30 Days Visa', from: '2025-01-01', to: '2025-12-31', source: 'Contract', priority: 'Preferred' },
  { id: '3', permitType: 'OK to Board - Standard', nationality: 'Pakistani', airline: 'Any Airline', processingTime: '48 Hours', adultRate: '200', childRate: '200', infantRate: '0', serviceFee: '40', urgentFee: '150', validityDays: '30', documentsRequired: 'Passport + Photo + Ticket', linkedVisa: '30 Days Visa', from: '2025-01-01', to: '2025-12-31', source: 'Supplier', priority: 'Normal' },
  { id: '4', permitType: 'OK to Board - VIP', nationality: 'All Nationalities', airline: 'Any Airline', processingTime: '4 Hours', adultRate: '450', childRate: '450', infantRate: '0', serviceFee: '100', urgentFee: '0', validityDays: '30', documentsRequired: 'Passport Copy', linkedVisa: 'None', from: '2025-01-01', to: '2025-12-31', source: 'Direct', priority: 'Preferred' },
  { id: '5', permitType: 'OKTB Group (10+)', nationality: 'Bangladeshi', airline: 'Biman Bangladesh', processingTime: '72 Hours', adultRate: '120', childRate: '120', infantRate: '0', serviceFee: '20', urgentFee: '80', validityDays: '30', documentsRequired: 'Full Documentation', linkedVisa: '30 Days Visa', from: '2025-01-01', to: '2025-12-31', source: 'Supplier', priority: 'Normal' },
];

export default function OktbRateManagement() {
  return (
    <RateSpreadsheet
      title="OKTB RATE MANAGEMENT"
      titleIcon="🏝️"
      titleColor="from-orange-500 to-orange-600"
      columns={defaultColumns}
      sampleData={sampleData}
    />
  );
}
