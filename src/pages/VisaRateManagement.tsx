import RateSpreadsheet, { ColumnDef, RowData } from '../components/RateSpreadsheet';

const defaultColumns: ColumnDef[] = [
  { key: 'visaType', label: 'Visa Type', width: 180, type: 'dropdown', options: ['14 Days Tourist Visa', '30 Days Tourist Visa', '60 Days Tourist Visa', '90 Days Tourist Visa', '14 Days Express', '30 Days Express', '48 Hours Transit Visa', '96 Hours Transit Visa', 'Multiple Entry 30 Days', 'Multiple Entry 90 Days', '5 Years Multiple Entry', 'Mission Visa', 'Student Visa', 'Work Visa'], visible: true },
  { key: 'nationality', label: 'Nationality', width: 150, type: 'dropdown', options: ['All Nationalities', 'Indian', 'Pakistani', 'Bangladeshi', 'Filipino', 'Sri Lankan', 'Nepalese', 'Egyptian', 'Jordanian', 'Lebanese', 'Moroccan', 'Nigerian', 'Kenyan', 'South African', 'Chinese', 'Russian', 'British', 'American', 'Canadian', 'Australian', 'European', 'GCC', 'CIS Countries', 'ASEAN Countries'], visible: true },
  { key: 'processingTime', label: 'Processing Time', width: 140, type: 'dropdown', options: ['24 Hours', '48 Hours', '72 Hours', '3-5 Working Days', '5-7 Working Days', '7-10 Working Days', '2 Weeks', 'Express (Same Day)'], visible: true },
  { key: 'adultRate', label: 'Adult Rate', width: 100, type: 'number', visible: true },
  { key: 'childRate', label: 'Child Rate', width: 100, type: 'number', visible: true },
  { key: 'infantRate', label: 'Infant Rate', width: 100, type: 'number', visible: true },
  { key: 'serviceFee', label: 'Service Fee', width: 100, type: 'number', visible: true },
  { key: 'urgentFee', label: 'Urgent Fee', width: 100, type: 'number', visible: true },
  { key: 'insuranceIncluded', label: 'Insurance Included', width: 150, type: 'dropdown', options: ['Yes', 'No', 'Optional Add-on'], visible: true },
  { key: 'insuranceCost', label: 'Insurance Cost', width: 120, type: 'number', visible: true },
  { key: 'validity', label: 'Validity (Days)', width: 120, type: 'number', visible: true },
  { key: 'entryType', label: 'Entry Type', width: 120, type: 'dropdown', options: ['Single Entry', 'Multiple Entry'], visible: true },
  { key: 'documentsRequired', label: 'Documents Required', width: 180, type: 'dropdown', options: ['Passport Copy Only', 'Passport + Photo', 'Passport + Photo + Bank Statement', 'Passport + Photo + Ticket', 'Full Documentation'], visible: true },
  { key: 'from', label: 'Valid From', width: 130, type: 'date', visible: true },
  { key: 'to', label: 'Valid To', width: 130, type: 'date', visible: true },
  { key: 'source', label: 'Source', width: 120, type: 'dropdown', options: ['Contract', 'Supplier', 'Direct', 'API', 'Excel', 'Google Sheet', 'Immigration Portal'], visible: true },
  { key: 'priority', label: 'Priority', width: 110, type: 'dropdown', options: ['Normal', 'Preferred', 'Backup', 'Promo'], visible: true },
];

const sampleData: RowData[] = [
  { id: '1', visaType: '30 Days Tourist Visa', nationality: 'Indian', processingTime: '3-5 Working Days', adultRate: '350', childRate: '350', infantRate: '0', serviceFee: '50', urgentFee: '200', insuranceIncluded: 'Yes', insuranceCost: '0', validity: '30', entryType: 'Single Entry', documentsRequired: 'Passport Copy Only', from: '2025-01-01', to: '2025-12-31', source: 'Contract', priority: 'Preferred' },
  { id: '2', visaType: '14 Days Tourist Visa', nationality: 'Indian', processingTime: '3-5 Working Days', adultRate: '280', childRate: '280', infantRate: '0', serviceFee: '50', urgentFee: '150', insuranceIncluded: 'Yes', insuranceCost: '0', validity: '14', entryType: 'Single Entry', documentsRequired: 'Passport Copy Only', from: '2025-01-01', to: '2025-12-31', source: 'Contract', priority: 'Preferred' },
  { id: '3', visaType: '60 Days Tourist Visa', nationality: 'Pakistani', processingTime: '5-7 Working Days', adultRate: '550', childRate: '550', infantRate: '0', serviceFee: '75', urgentFee: '250', insuranceIncluded: 'Optional Add-on', insuranceCost: '80', validity: '60', entryType: 'Single Entry', documentsRequired: 'Passport + Photo', from: '2025-01-01', to: '2025-12-31', source: 'Supplier', priority: 'Normal' },
  { id: '4', visaType: '90 Days Tourist Visa', nationality: 'All Nationalities', processingTime: '5-7 Working Days', adultRate: '850', childRate: '850', infantRate: '0', serviceFee: '100', urgentFee: '300', insuranceIncluded: 'Yes', insuranceCost: '0', validity: '90', entryType: 'Single Entry', documentsRequired: 'Passport + Photo + Bank Statement', from: '2025-01-01', to: '2025-12-31', source: 'Direct', priority: 'Normal' },
  { id: '5', visaType: '48 Hours Transit Visa', nationality: 'All Nationalities', processingTime: '24 Hours', adultRate: '100', childRate: '100', infantRate: '0', serviceFee: '30', urgentFee: '0', insuranceIncluded: 'No', insuranceCost: '0', validity: '2', entryType: 'Single Entry', documentsRequired: 'Passport + Photo + Ticket', from: '2025-01-01', to: '2025-12-31', source: 'Contract', priority: 'Preferred' },
  { id: '6', visaType: '30 Days Express', nationality: 'Filipino', processingTime: 'Express (Same Day)', adultRate: '580', childRate: '580', infantRate: '0', serviceFee: '100', urgentFee: '0', insuranceIncluded: 'Yes', insuranceCost: '0', validity: '30', entryType: 'Single Entry', documentsRequired: 'Passport + Photo', from: '2025-01-01', to: '2025-12-31', source: 'Supplier', priority: 'Normal' },
];

export default function VisaRateManagement() {
  return (
    <RateSpreadsheet
      title="VISA RATE MANAGEMENT"
      titleIcon="🛂"
      titleColor="from-green-600 to-green-700"
      columns={defaultColumns}
      sampleData={sampleData}
    />
  );
}
