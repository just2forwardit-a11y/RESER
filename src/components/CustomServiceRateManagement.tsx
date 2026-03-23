import RateSpreadsheet, { ColumnDef, RowData, createEmptyRow } from './RateSpreadsheet';

interface Props {
  name: string;
  icon: string;
  color: string;
}

export default function CustomServiceRateManagement({ name, icon, color }: Props) {
  const columns: ColumnDef[] = [
    { key: 'serviceName',   label: 'Service Name',    width: 180, type: 'text',     visible: true },
    { key: 'category',      label: 'Category',        width: 130, type: 'dropdown', visible: true, options: ['Standard', 'Premium', 'VIP', 'Economy', 'Luxury'] },
    { key: 'description',   label: 'Description',     width: 200, type: 'text',     visible: true },
    { key: 'adultRate',     label: 'Adult Rate',      width: 110, type: 'number',   visible: true },
    { key: 'childRate',     label: 'Child Rate',      width: 110, type: 'number',   visible: true },
    { key: 'infantRate',    label: 'Infant Rate',     width: 110, type: 'number',   visible: true },
    { key: 'maxPax',        label: 'Max Pax',         width: 100, type: 'number',   visible: true },
    { key: 'currency',      label: 'Currency',        width: 100, type: 'dropdown', visible: true, options: ['AED', 'USD', 'EUR', 'GBP', 'SAR', 'QAR'] },
    { key: 'rateType',      label: 'Rate Type',       width: 130, type: 'dropdown', visible: true, options: ['Per Person', 'Per Group', 'Per Unit', 'Per Day', 'Per Hour', 'Flat Rate'] },
    { key: 'availability',  label: 'Availability',    width: 130, type: 'dropdown', visible: true, options: ['Available', 'Limited', 'On Request', 'Sold Out', 'Seasonal'] },
    { key: 'validFrom',     label: 'Valid From',      width: 120, type: 'date',     visible: true },
    { key: 'validTo',       label: 'Valid To',        width: 120, type: 'date',     visible: true },
    { key: 'source',        label: 'Source',          width: 130, type: 'dropdown', visible: true, options: ['Contract', 'Supplier', 'Direct', 'API', 'Excel', 'Google Sheet'] },
    { key: 'priority',      label: 'Priority',        width: 120, type: 'dropdown', visible: true, options: ['Normal', 'Preferred', 'Backup', 'Promo'] },
    { key: 'notes',         label: 'Notes',           width: 180, type: 'text',     visible: true },
  ];

  const sampleData: RowData[] = [
    createEmptyRow(columns),
    createEmptyRow(columns),
    createEmptyRow(columns),
  ];

  const templateColumns = [
    'Service Name',
    'Category',
    'Description',
    'Adult Rate',
    'Child Rate',
    'Infant Rate',
    'Max Pax',
    'Currency',
    'Rate Type',
    'Availability',
    'Valid From',
    'Valid To',
    'Source',
    'Priority',
    'Notes',
  ];

  return (
    <RateSpreadsheet
      title={`${name} RATE MANAGEMENT`}
      titleIcon={icon || '⚙️'}
      titleColor={color || 'blue'}
      columns={columns}
      sampleData={sampleData}
      templateColumns={templateColumns}
    />
  );
}
