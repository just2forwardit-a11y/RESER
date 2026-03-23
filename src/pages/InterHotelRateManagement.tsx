import { useState, useRef, useEffect, useCallback } from 'react';

// ===== TYPES =====
interface ColumnDef {
  key: string;
  label: string;
  width: number;
  type: 'text' | 'dropdown' | 'number' | 'date';
  options?: string[];
  visible: boolean;
  custom?: boolean;
}

interface RateSource {
  id: string;
  name: string;
  icon: string;
  type: 'system' | 'excel' | 'google' | 'url' | 'http' | 'pdf' | 'custom';
  color: string;
  status: 'active' | 'inactive' | 'error';
  lastSync?: string;
  rateCount: number;
}

type RowData = Record<string, string>;

// ===== INTER-HOTEL SPECIFIC COLUMNS =====
const defaultColumns: ColumnDef[] = [
  { key: 'fromHotel', label: 'From Hotel', width: 180, type: 'text', visible: true },
  { key: 'fromCity', label: 'From City', width: 130, type: 'dropdown', options: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain', 'Al Ain'], visible: true },
  { key: 'toHotel', label: 'To Hotel', width: 180, type: 'text', visible: true },
  { key: 'toCity', label: 'To City', width: 130, type: 'dropdown', options: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain', 'Al Ain'], visible: true },
  { key: 'vehicleType', label: 'Vehicle Type', width: 150, type: 'dropdown', options: ['Sedan', 'SUV/4x4', 'Van (7 Seater)', 'Minibus (14)', 'Coaster (22)', 'Bus (35)', 'Bus (50)', 'Luxury Sedan', 'Luxury SUV', 'Limousine'], visible: true },
  { key: 'adultRate', label: 'Adult Rate', width: 100, type: 'number', visible: true },
  { key: 'childRate', label: 'Child Rate', width: 100, type: 'number', visible: true },
  { key: 'infantRate', label: 'Infant Rate', width: 100, type: 'number', visible: true },
  { key: 'maxAdults', label: 'Max Adults', width: 100, type: 'number', visible: true },
  { key: 'maxChildren', label: 'Max Children', width: 110, type: 'number', visible: true },
  { key: 'maxInfants', label: 'Max Infants', width: 100, type: 'number', visible: true },
  { key: 'perVehicleRate', label: 'Per Vehicle Rate', width: 140, type: 'number', visible: true },
  { key: 'rateType', label: 'Rate Type', width: 120, type: 'dropdown', options: ['Per Person', 'Per Vehicle', 'Per Trip'], visible: true },
  { key: 'tripType', label: 'Trip Type', width: 120, type: 'dropdown', options: ['One Way', 'Round Trip'], visible: true },
  { key: 'estimatedTime', label: 'Est. Time (mins)', width: 130, type: 'number', visible: true },
  { key: 'distance', label: 'Distance (km)', width: 120, type: 'number', visible: true },
  { key: 'luggageCapacity', label: 'Luggage', width: 100, type: 'dropdown', options: ['Small', 'Medium', 'Large', 'Extra Large'], visible: true },
  { key: 'from', label: 'Valid From', width: 130, type: 'date', visible: true },
  { key: 'to', label: 'Valid To', width: 130, type: 'date', visible: true },
  { key: 'source', label: 'Source', width: 120, type: 'dropdown', options: ['Contract', 'Supplier', 'Direct', 'API', 'Excel', 'Google Sheet'], visible: true },
  { key: 'priority', label: 'Priority', width: 110, type: 'dropdown', options: ['Normal', 'Preferred', 'Backup', 'Promo'], visible: true },
];

const createEmptyRow = (cols: ColumnDef[]): RowData => {
  const row: RowData = { id: Date.now().toString() + Math.random().toString(36).slice(2) };
  cols.forEach(c => { row[c.key] = ''; });
  return row;
};

const sampleData: RowData[] = [
  { id: '1', fromHotel: 'Atlantis The Palm', fromCity: 'Dubai', toHotel: 'Emirates Palace', toCity: 'Abu Dhabi', vehicleType: 'Sedan', adultRate: '250', childRate: '125', infantRate: '0', maxAdults: '3', maxChildren: '2', maxInfants: '1', perVehicleRate: '450', rateType: 'Per Vehicle', tripType: 'One Way', estimatedTime: '90', distance: '150', luggageCapacity: 'Large', from: '2026-01-01', to: '2026-09-30', source: 'Contract', priority: 'Normal' },
  { id: '2', fromHotel: 'Burj Al Arab', fromCity: 'Dubai', toHotel: 'Yas Island Hotels', toCity: 'Abu Dhabi', vehicleType: 'Luxury SUV', adultRate: '400', childRate: '200', infantRate: '0', maxAdults: '4', maxChildren: '2', maxInfants: '1', perVehicleRate: '750', rateType: 'Per Vehicle', tripType: 'One Way', estimatedTime: '100', distance: '160', luggageCapacity: 'Extra Large', from: '2026-01-01', to: '2026-09-30', source: 'Direct', priority: 'Preferred' },
  { id: '3', fromHotel: 'JW Marriott Marquis', fromCity: 'Dubai', toHotel: 'Intercontinental', toCity: 'Abu Dhabi', vehicleType: 'Van (7 Seater)', adultRate: '180', childRate: '90', infantRate: '0', maxAdults: '6', maxChildren: '3', maxInfants: '2', perVehicleRate: '550', rateType: 'Per Vehicle', tripType: 'One Way', estimatedTime: '85', distance: '145', luggageCapacity: 'Large', from: '2026-01-01', to: '2026-09-30', source: 'Supplier', priority: 'Normal' },
  { id: '4', fromHotel: 'Rove Marina', fromCity: 'Dubai', toHotel: 'Hilton Abu Dhabi', toCity: 'Abu Dhabi', vehicleType: 'Sedan', adultRate: '200', childRate: '100', infantRate: '0', maxAdults: '3', maxChildren: '2', maxInfants: '1', perVehicleRate: '380', rateType: 'Per Vehicle', tripType: 'One Way', estimatedTime: '80', distance: '140', luggageCapacity: 'Medium', from: '2026-01-01', to: '2026-09-30', source: 'Excel', priority: 'Normal' },
  { id: '5', fromHotel: 'Address Downtown', fromCity: 'Dubai', toHotel: 'Coral Beach Sharjah', toCity: 'Sharjah', vehicleType: 'SUV/4x4', adultRate: '150', childRate: '75', infantRate: '0', maxAdults: '4', maxChildren: '2', maxInfants: '1', perVehicleRate: '280', rateType: 'Per Vehicle', tripType: 'One Way', estimatedTime: '45', distance: '35', luggageCapacity: 'Large', from: '2026-01-01', to: '2026-09-30', source: 'Contract', priority: 'Normal' },
  { id: '6', fromHotel: 'Palazzo Versace', fromCity: 'Dubai', toHotel: 'Ajman Saray', toCity: 'Ajman', vehicleType: 'Luxury Sedan', adultRate: '220', childRate: '110', infantRate: '0', maxAdults: '3', maxChildren: '2', maxInfants: '1', perVehicleRate: '420', rateType: 'Per Vehicle', tripType: 'One Way', estimatedTime: '55', distance: '45', luggageCapacity: 'Medium', from: '2026-01-01', to: '2026-09-30', source: 'Direct', priority: 'Preferred' },
  { id: '7', fromHotel: 'Marriott Al Jaddaf', fromCity: 'Dubai', toHotel: 'Waldorf Astoria', toCity: 'Ras Al Khaimah', vehicleType: 'SUV/4x4', adultRate: '350', childRate: '175', infantRate: '0', maxAdults: '4', maxChildren: '2', maxInfants: '1', perVehicleRate: '650', rateType: 'Per Vehicle', tripType: 'One Way', estimatedTime: '120', distance: '110', luggageCapacity: 'Large', from: '2026-01-01', to: '2026-09-30', source: 'Supplier', priority: 'Normal' },
  { id: '8', fromHotel: 'Le Meridien Dubai', fromCity: 'Dubai', toHotel: 'Fairmont Fujairah', toCity: 'Fujairah', vehicleType: 'Minibus (14)', adultRate: '280', childRate: '140', infantRate: '0', maxAdults: '12', maxChildren: '6', maxInfants: '3', perVehicleRate: '850', rateType: 'Per Vehicle', tripType: 'One Way', estimatedTime: '150', distance: '130', luggageCapacity: 'Extra Large', from: '2026-01-01', to: '2026-09-30', source: 'Contract', priority: 'Preferred' },
];

// ===== DEFAULT SOURCES =====
const defaultSources: RateSource[] = [
  { id: 'system', name: 'System Inbuilt', icon: '📊', type: 'system', color: 'blue', status: 'active', lastSync: 'Live', rateCount: 8 },
  { id: 'excel', name: 'Excel Sheet', icon: '📗', type: 'excel', color: 'green', status: 'inactive', rateCount: 0 },
  { id: 'google', name: 'Google Spreadsheet', icon: '📋', type: 'google', color: 'yellow', status: 'inactive', rateCount: 0 },
  { id: 'url', name: 'URL', icon: '🔗', type: 'url', color: 'purple', status: 'inactive', rateCount: 0 },
  { id: 'http', name: 'HTTP / API', icon: '🔌', type: 'http', color: 'orange', status: 'inactive', rateCount: 0 },
  { id: 'pdf', name: 'PDF', icon: '📄', type: 'pdf', color: 'red', status: 'inactive', rateCount: 0 },
];

// Template columns for download
const templateColumns = [
  'From Hotel',
  'From City',
  'To Hotel',
  'To City',
  'Vehicle Type',
  'Adult Rate',
  'Child Rate',
  'Infant Rate',
  'Max Adults',
  'Max Children',
  'Max Infants',
  'Per Vehicle Rate',
  'Rate Type',
  'Trip Type',
  'Est. Time (mins)',
  'Distance (km)',
  'Luggage',
  'Valid From',
  'Valid To',
  'Source',
  'Priority'
];

// ===== MAIN COMPONENT =====
export default function InterHotelRateManagement() {
  const [activeSource, setActiveSource] = useState<string>('system');
  const [sources, setSources] = useState<RateSource[]>(defaultSources);
  const [showAddSource, setShowAddSource] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceType, setNewSourceType] = useState<'excel' | 'google' | 'url' | 'http' | 'pdf' | 'custom'>('custom');

  // Spreadsheet state
  const [columns, setColumns] = useState<ColumnDef[]>(defaultColumns);
  const [data, setData] = useState<RowData[]>(sampleData);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [editingCell, setEditingCell] = useState<{ rowId: string; colKey: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showColumnManager, setShowColumnManager] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'idle'>('idle');
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteText, setPasteText] = useState('');

  const tableRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load from localStorage
  useEffect(() => {
    const savedData = localStorage.getItem('interHotelRates');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.data) setData(parsed.data);
        if (parsed.columns) setColumns(parsed.columns);
      } catch (e) {
        console.error('Error loading saved data:', e);
      }
    }
  }, []);

  // Auto-save
  const saveData = useCallback(() => {
    setSaveStatus('saving');
    localStorage.setItem('interHotelRates', JSON.stringify({ data, columns }));
    setTimeout(() => setSaveStatus('saved'), 500);
    setTimeout(() => setSaveStatus('idle'), 2000);
  }, [data, columns]);

  useEffect(() => {
    const timer = setTimeout(saveData, 1000);
    return () => clearTimeout(timer);
  }, [data, columns, saveData]);

  // Cell editing
  const startEditing = (rowId: string, colKey: string, currentValue: string) => {
    setEditingCell({ rowId, colKey });
    setEditValue(currentValue || '');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const saveCell = () => {
    if (editingCell) {
      setData(prev => prev.map(row =>
        row.id === editingCell.rowId ? { ...row, [editingCell.colKey]: editValue } : row
      ));
      setEditingCell(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveCell();
    } else if (e.key === 'Escape') {
      setEditingCell(null);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      saveCell();
      // Move to next cell
      if (editingCell) {
        const visibleCols = columns.filter(c => c.visible);
        const colIdx = visibleCols.findIndex(c => c.key === editingCell.colKey);
        const rowIdx = data.findIndex(r => r.id === editingCell.rowId);
        if (colIdx < visibleCols.length - 1) {
          startEditing(editingCell.rowId, visibleCols[colIdx + 1].key, data[rowIdx][visibleCols[colIdx + 1].key] || '');
        } else if (rowIdx < data.length - 1) {
          startEditing(data[rowIdx + 1].id, visibleCols[0].key, data[rowIdx + 1][visibleCols[0].key] || '');
        }
      }
    }
  };

  // Row operations
  const addRow = () => {
    setData(prev => [...prev, createEmptyRow(columns)]);
  };

  const addMultipleRows = (count: number) => {
    const newRows = Array.from({ length: count }, () => createEmptyRow(columns));
    setData(prev => [...prev, ...newRows]);
  };

  const deleteSelectedRows = () => {
    setData(prev => prev.filter(row => !selectedRows.has(row.id)));
    setSelectedRows(new Set());
  };

  const duplicateRow = (rowId: string) => {
    const row = data.find(r => r.id === rowId);
    if (row) {
      const newRow = { ...row, id: Date.now().toString() + Math.random().toString(36).slice(2) };
      setData(prev => [...prev, newRow]);
    }
  };

  // Column visibility
  const toggleColumnVisibility = (key: string) => {
    setColumns(prev => prev.map(col =>
      col.key === key ? { ...col, visible: !col.visible } : col
    ));
  };

  // Paste from Excel
  const handlePaste = () => {
    const lines = pasteText.trim().split('\n');
    const newRows: RowData[] = lines.map(line => {
      const values = line.split('\t');
      const row = createEmptyRow(columns);
      columns.forEach((col, idx) => {
        if (values[idx]) row[col.key] = values[idx].trim();
      });
      return row;
    });
    setData(prev => [...prev, ...newRows]);
    setShowPasteModal(false);
    setPasteText('');
  };

  // Template download
  const handleDownloadTemplate = () => {
    const headers = templateColumns.join(',');
    const sampleRow = [
      'Atlantis The Palm', 'Dubai', 'Emirates Palace', 'Abu Dhabi', 'Sedan',
      '250', '125', '0', '3', '2', '1', '450', 'Per Vehicle', 'One Way',
      '90', '150', 'Large', '01-Jan-2026', '30-Sep-2026', 'Contract', 'Normal'
    ].join(',');
    const sampleRow2 = [
      'Burj Al Arab', 'Dubai', 'Yas Island Hotels', 'Abu Dhabi', 'Luxury SUV',
      '400', '200', '0', '4', '2', '1', '750', 'Per Vehicle', 'One Way',
      '100', '160', 'Extra Large', '01-Jan-2026', '30-Sep-2026', 'Direct', 'Preferred'
    ].join(',');
    const csv = `${headers}\n${sampleRow}\n${sampleRow2}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inter_hotel_rates_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Add source
  const addSource = () => {
    if (!newSourceName.trim()) return;
    const newSource: RateSource = {
      id: `custom_${Date.now()}`,
      name: newSourceName.trim(),
      icon: newSourceType === 'excel' ? '📗' : newSourceType === 'google' ? '📋' : newSourceType === 'url' ? '🔗' : newSourceType === 'http' ? '🔌' : newSourceType === 'pdf' ? '📄' : '📦',
      type: newSourceType,
      color: 'gray',
      status: 'inactive',
      rateCount: 0,
    };
    setSources(prev => [...prev, newSource]);
    setShowAddSource(false);
    setNewSourceName('');
  };

  const removeSource = (id: string) => {
    if (['system', 'excel', 'google', 'url', 'http', 'pdf'].includes(id)) return;
    setSources(prev => prev.filter(s => s.id !== id));
    if (activeSource === id) setActiveSource('system');
  };

  // Filter data
  const filteredData = data.filter(row =>
    Object.values(row).some(val =>
      val?.toString().toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const visibleColumns = columns.filter(c => c.visible);

  // Render source tabs
  const renderSourceTabs = () => (
    <div className="flex flex-wrap gap-2 mb-4 p-4 bg-gray-50 rounded-lg">
      {sources.map(source => (
        <button
          key={source.id}
          onClick={() => setActiveSource(source.id)}
          className={`relative px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
            activeSource === source.id
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          <span>{source.icon}</span>
          <span>{source.name}</span>
          {source.rateCount > 0 && (
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${
              activeSource === source.id ? 'bg-white/20' : 'bg-gray-100'
            }`}>
              {source.rateCount}
            </span>
          )}
          {!['system', 'excel', 'google', 'url', 'http', 'pdf'].includes(source.id) && (
            <button
              onClick={(e) => { e.stopPropagation(); removeSource(source.id); }}
              className="ml-1 text-red-400 hover:text-red-600"
            >
              ×
            </button>
          )}
        </button>
      ))}
      <button
        onClick={() => setShowAddSource(true)}
        className="px-4 py-2 rounded-lg font-medium bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 flex items-center gap-2"
      >
        <span>＋</span>
        <span>Add Source</span>
      </button>
    </div>
  );

  // Render system view (spreadsheet)
  const renderSystemView = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 p-4 border-b border-gray-200 bg-gray-50">
        <button onClick={addRow} className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium flex items-center gap-1">
          ＋ Add Row
        </button>
        <div className="relative group">
          <button className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
            ＋ Add Multiple ▾
          </button>
          <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
            {[5, 10, 20, 50].map(n => (
              <button key={n} onClick={() => addMultipleRows(n)} className="block w-full px-4 py-2 text-left hover:bg-gray-100 text-sm">
                Add {n} rows
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => setShowPasteModal(true)} className="px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium">
          📋 Paste from Excel
        </button>
        {selectedRows.size > 0 && (
          <button onClick={deleteSelectedRows} className="px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium">
            🗑 Delete Selected ({selectedRows.size})
          </button>
        )}
        <div className="flex-1" />
        <div className="relative">
          <input
            type="text"
            placeholder="🔍 Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm w-48"
          />
        </div>
        <button
          onClick={() => setShowColumnManager(!showColumnManager)}
          className="px-3 py-1.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm font-medium"
        >
          ⚙️ Columns ({visibleColumns.length}/{columns.length})
        </button>
        <div className={`text-sm font-medium ${
          saveStatus === 'saving' ? 'text-amber-600' : saveStatus === 'saved' ? 'text-green-600' : 'text-gray-400'
        }`}>
          {saveStatus === 'saving' ? '⏳ Saving...' : saveStatus === 'saved' ? '✅ Saved' : ''}
        </div>
      </div>

      {/* Column Manager */}
      {showColumnManager && (
        <div className="p-4 bg-gray-100 border-b border-gray-200">
          <div className="flex flex-wrap gap-2">
            {columns.map(col => (
              <label key={col.key} className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-lg border cursor-pointer hover:bg-gray-50">
                <input
                  type="checkbox"
                  checked={col.visible}
                  onChange={() => toggleColumnVisibility(col.key)}
                  className="rounded"
                />
                <span className="text-sm">{col.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Spreadsheet */}
      <div ref={tableRef} className="overflow-auto max-h-[600px]">
        <table className="w-full border-collapse min-w-max">
          <thead className="sticky top-0 z-10">
            <tr className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white">
              <th className="px-2 py-3 text-left w-10 border-r border-teal-500">
                <input
                  type="checkbox"
                  checked={selectedRows.size === filteredData.length && filteredData.length > 0}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedRows(new Set(filteredData.map(r => r.id)));
                    } else {
                      setSelectedRows(new Set());
                    }
                  }}
                  className="rounded"
                />
              </th>
              <th className="px-2 py-3 text-center w-10 border-r border-teal-500 text-xs">#</th>
              {visibleColumns.map(col => (
                <th
                  key={col.key}
                  className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider border-r border-teal-500 whitespace-nowrap"
                  style={{ minWidth: col.width }}
                >
                  {col.label}
                </th>
              ))}
              <th className="px-2 py-3 text-center w-20 text-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((row, rowIdx) => (
              <tr key={row.id} className={`border-b border-gray-200 hover:bg-blue-50 ${selectedRows.has(row.id) ? 'bg-blue-100' : ''}`}>
                <td className="px-2 py-2 border-r border-gray-200">
                  <input
                    type="checkbox"
                    checked={selectedRows.has(row.id)}
                    onChange={(e) => {
                      const newSelected = new Set(selectedRows);
                      if (e.target.checked) {
                        newSelected.add(row.id);
                      } else {
                        newSelected.delete(row.id);
                      }
                      setSelectedRows(newSelected);
                    }}
                    className="rounded"
                  />
                </td>
                <td className="px-2 py-2 text-center text-xs text-gray-500 border-r border-gray-200">
                  {rowIdx + 1}
                </td>
                {visibleColumns.map(col => (
                  <td
                    key={col.key}
                    className="px-1 py-1 border-r border-gray-200 cursor-pointer hover:bg-blue-100"
                    onClick={() => startEditing(row.id, col.key, row[col.key] || '')}
                  >
                    {editingCell?.rowId === row.id && editingCell?.colKey === col.key ? (
                      col.type === 'dropdown' ? (
                        <select
                          ref={inputRef as any}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={saveCell}
                          onKeyDown={handleKeyDown}
                          className="w-full px-2 py-1 border-2 border-blue-500 rounded text-sm focus:outline-none"
                          autoFocus
                        >
                          <option value="">Select...</option>
                          {col.options?.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          ref={inputRef}
                          type={col.type === 'number' ? 'number' : col.type === 'date' ? 'date' : 'text'}
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={saveCell}
                          onKeyDown={handleKeyDown}
                          className="w-full px-2 py-1 border-2 border-blue-500 rounded text-sm focus:outline-none"
                        />
                      )
                    ) : (
                      <div className="px-2 py-1 text-sm truncate" style={{ minWidth: col.width - 10 }}>
                        {row[col.key] || <span className="text-gray-300">—</span>}
                      </div>
                    )}
                  </td>
                ))}
                <td className="px-2 py-2 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => duplicateRow(row.id)}
                      className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                      title="Duplicate"
                    >
                      📄
                    </button>
                    <button
                      onClick={() => {
                        setData(prev => prev.filter(r => r.id !== row.id));
                      }}
                      className="p-1 text-red-600 hover:bg-red-100 rounded"
                      title="Delete"
                    >
                      ✕
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="p-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-600">
        {filteredData.length} rows | Tab: next cell | Enter: save | Esc: cancel
      </div>
    </div>
  );

  // Render Excel view
  const renderExcelView = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold mb-4">📗 Excel Sheet Upload</h3>
      
      <button
        onClick={handleDownloadTemplate}
        className="w-full mb-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all flex items-center justify-center gap-2"
      >
        📥 Download Excel Template
      </button>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-500 transition-colors cursor-pointer">
        <div className="text-4xl mb-2">📤</div>
        <p className="text-gray-600 mb-2">Drag & drop Excel file here</p>
        <p className="text-gray-400 text-sm">or click to browse</p>
        <input type="file" accept=".xlsx,.xls,.csv" className="hidden" />
      </div>

      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Or paste Excel URL:</label>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="https://example.com/rates.xlsx"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            Upload
          </button>
        </div>
      </div>
    </div>
  );

  // Render other source views
  const renderOtherView = (sourceType: string) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold mb-4">
        {sourceType === 'google' && '📋 Google Spreadsheet'}
        {sourceType === 'url' && '🔗 URL / Portal Link'}
        {sourceType === 'http' && '🔌 HTTP / API'}
        {sourceType === 'pdf' && '📄 PDF Upload'}
      </h3>
      
      {sourceType === 'google' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Google Sheet URL:</label>
          <input
            type="text"
            placeholder="https://docs.google.com/spreadsheets/d/..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
          />
          <button className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600">
            Connect & Import
          </button>
        </div>
      )}

      {sourceType === 'url' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Portal/URL:</label>
          <input
            type="text"
            placeholder="https://supplier-portal.com/rates"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
          />
          <button className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
            Fetch Rates
          </button>
        </div>
      )}

      {sourceType === 'http' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">API Endpoint:</label>
            <input type="text" placeholder="https://api.supplier.com/rates" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">API Key:</label>
            <input type="password" placeholder="Enter API key" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
          </div>
          <button className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
            Test & Connect
          </button>
        </div>
      )}

      {sourceType === 'pdf' && (
        <div>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-red-500 transition-colors cursor-pointer">
            <div className="text-4xl mb-2">📄</div>
            <p className="text-gray-600 mb-2">Drag & drop PDF rate sheet here</p>
            <p className="text-gray-400 text-sm">or click to browse</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
          <span className="text-3xl">🏨↔️🏨</span>
          INTER HOTEL RATE MANAGEMENT
        </h1>
        <p className="text-gray-600 mt-1">Manage transfer rates between hotels and properties</p>
      </div>

      {/* Source Tabs */}
      {renderSourceTabs()}

      {/* Active View */}
      {activeSource === 'system' && renderSystemView()}
      {activeSource === 'excel' && renderExcelView()}
      {['google', 'url', 'http', 'pdf'].includes(activeSource) && renderOtherView(activeSource)}

      {/* Paste Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4">
            <h3 className="text-lg font-semibold mb-4">📋 Paste from Excel</h3>
            <p className="text-sm text-gray-600 mb-4">Copy rows from Excel and paste below (tab-separated):</p>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste Excel data here..."
              className="w-full h-48 p-3 border border-gray-300 rounded-lg font-mono text-sm"
            />
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => { setShowPasteModal(false); setPasteText(''); }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handlePaste}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Import Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Source Modal */}
      {showAddSource && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">➕ Add New Rate Source</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Source Name</label>
                <input
                  type="text"
                  value={newSourceName}
                  onChange={(e) => setNewSourceName(e.target.value)}
                  placeholder="e.g., Supplier XYZ"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Source Type</label>
                <select
                  value={newSourceType}
                  onChange={(e) => setNewSourceType(e.target.value as any)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="excel">Excel Sheet</option>
                  <option value="google">Google Spreadsheet</option>
                  <option value="url">URL / Portal</option>
                  <option value="http">HTTP / API</option>
                  <option value="pdf">PDF</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => { setShowAddSource(false); setNewSourceName(''); }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={addSource}
                className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600"
              >
                Add Source
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
