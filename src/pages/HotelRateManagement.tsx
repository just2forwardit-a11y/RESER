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
  config?: Record<string, string>;
}

type RowData = Record<string, string>;

// ===== DEFAULT COLUMNS =====
const defaultColumns: ColumnDef[] = [
  { key: 'hotelName', label: 'Hotel Name', width: 180, type: 'text', visible: true },
  { key: 'area', label: 'Area', width: 140, type: 'dropdown', options: ['Marina', 'Downtown', 'Palm Jumeirah', 'JBR', 'Business Bay', 'Deira', 'Bur Dubai', 'Al Barsha', 'Sheikh Zayed Rd', 'Jumeirah', 'Creek', 'Silicon Oasis', 'Sports City', 'JLT', 'DIFC'], visible: true },
  { key: 'category', label: 'Category', width: 100, type: 'dropdown', options: ['2★', '3★', '4★', '5★'], visible: true },
  { key: 'room', label: 'Room', width: 140, type: 'dropdown', options: ['Standard', 'Superior', 'Deluxe', 'Premium', 'Suite', 'Family', 'Studio', 'Executive', 'Presidential'], visible: true },
  { key: 'meal', label: 'Meal', width: 80, type: 'dropdown', options: ['RO', 'BB', 'HB', 'FB', 'AI'], visible: true },
  { key: 'single', label: 'Single', width: 90, type: 'number', visible: true },
  { key: 'double', label: 'Double', width: 90, type: 'number', visible: true },
  { key: 'childWithBed', label: 'Child w/ Bed', width: 110, type: 'number', visible: true },
  { key: 'childWithoutBed', label: 'Child w/o Bed', width: 115, type: 'number', visible: true },
  { key: 'maxPax', label: 'Max Pax', width: 90, type: 'number', visible: true },
  { key: 'extraBed', label: 'Extra Bed', width: 95, type: 'number', visible: true },
  { key: 'from', label: 'From', width: 130, type: 'date', visible: true },
  { key: 'to', label: 'To', width: 130, type: 'date', visible: true },
  { key: 'source', label: 'Source', width: 120, type: 'dropdown', options: ['Contract', 'Supplier', 'Direct', 'API', 'Excel', 'Google Sheet'], visible: true },
  { key: 'priority', label: 'Priority', width: 110, type: 'dropdown', options: ['Normal', 'Preferred', 'Backup', 'Promo'], visible: true },
];

const createEmptyRow = (cols: ColumnDef[]): RowData => {
  const row: RowData = { id: Date.now().toString() + Math.random().toString(36).slice(2) };
  cols.forEach(c => { row[c.key] = ''; });
  return row;
};

const sampleData: RowData[] = [
  { id: '1', hotelName: 'Rove Marina', area: 'Marina', category: '3★', room: 'Standard', meal: 'BB', single: '280', double: '350', childWithBed: '120', childWithoutBed: '0', maxPax: '3', extraBed: '120', from: '2025-01-01', to: '2025-09-30', source: 'Contract', priority: 'Preferred' },
  { id: '2', hotelName: 'Rove Marina', area: 'Marina', category: '3★', room: 'Deluxe', meal: 'BB', single: '380', double: '450', childWithBed: '150', childWithoutBed: '0', maxPax: '3', extraBed: '150', from: '2025-01-01', to: '2025-09-30', source: 'Contract', priority: 'Preferred' },
  { id: '3', hotelName: 'Atlantis The Palm', area: 'Palm Jumeirah', category: '5★', room: 'Standard', meal: 'HB', single: '850', double: '950', childWithBed: '250', childWithoutBed: '0', maxPax: '4', extraBed: '280', from: '2025-01-01', to: '2025-06-30', source: 'Direct', priority: 'Preferred' },
  { id: '4', hotelName: 'Atlantis The Palm', area: 'Palm Jumeirah', category: '5★', room: 'Suite', meal: 'FB', single: '1800', double: '2100', childWithBed: '400', childWithoutBed: '200', maxPax: '4', extraBed: '450', from: '2025-01-01', to: '2025-06-30', source: 'Direct', priority: 'Preferred' },
  { id: '5', hotelName: 'Citymax Bur Dubai', area: 'Bur Dubai', category: '3★', room: 'Standard', meal: 'BB', single: '180', double: '220', childWithBed: '80', childWithoutBed: '0', maxPax: '3', extraBed: '80', from: '2025-01-01', to: '2025-12-31', source: 'Supplier', priority: 'Normal' },
  { id: '6', hotelName: 'JW Marriott Marquis', area: 'Business Bay', category: '5★', room: 'Deluxe', meal: 'BB', single: '650', double: '750', childWithBed: '200', childWithoutBed: '0', maxPax: '3', extraBed: '220', from: '2025-01-01', to: '2025-09-30', source: 'Contract', priority: 'Normal' },
  { id: '7', hotelName: 'Hilton Dubai Creek', area: 'Creek', category: '4★', room: 'Standard', meal: 'BB', single: '420', double: '520', childWithBed: '150', childWithoutBed: '50', maxPax: '3', extraBed: '160', from: '2025-02-01', to: '2025-08-31', source: 'Supplier', priority: 'Normal' },
  { id: '8', hotelName: 'Novotel Al Barsha', area: 'Al Barsha', category: '4★', room: 'Superior', meal: 'HB', single: '380', double: '460', childWithBed: '130', childWithoutBed: '0', maxPax: '3', extraBed: '140', from: '2025-01-01', to: '2025-12-31', source: 'Contract', priority: 'Preferred' },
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

// ===== MAIN COMPONENT =====
export default function HotelRateManagement() {
  const [activeSource, setActiveSource] = useState<string>('system');
  const [sources, setSources] = useState<RateSource[]>(defaultSources);
  const [showAddSource, setShowAddSource] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceType, setNewSourceType] = useState<'excel' | 'google' | 'url' | 'http' | 'pdf' | 'custom'>('custom');

  // Excel upload state
  const [excelFiles, setExcelFiles] = useState<{ name: string; date: string; rows: number; status: string }[]>([]);
  const [dragActive, setDragActive] = useState(false);

  // Google sheet state
  const [googleSheets, setGoogleSheets] = useState<{ url: string; name: string; status: string; lastSync: string }[]>([]);
  const [gSheetUrl, setGSheetUrl] = useState('');
  const [gSheetName, setGSheetName] = useState('');

  // URL state
  const [urlSources, setUrlSources] = useState<{ url: string; name: string; format: string; status: string; lastSync: string }[]>([]);
  const [newUrl, setNewUrl] = useState('');
  const [newUrlName, setNewUrlName] = useState('');
  const [newUrlFormat, setNewUrlFormat] = useState('JSON');

  // HTTP/API state
  const [apiSources, setApiSources] = useState<{ endpoint: string; name: string; method: string; apiKey: string; status: string; lastSync: string }[]>([]);
  const [apiEndpoint, setApiEndpoint] = useState('');
  const [apiName, setApiName] = useState('');
  const [apiMethod, setApiMethod] = useState('GET');
  const [apiKey, setApiKey] = useState('');

  // PDF state
  const [pdfFiles, setPdfFiles] = useState<{ name: string; date: string; pages: number; hotel: string; validFrom: string; validTo: string; status: string }[]>([]);
  const [pdfDragActive, setPdfDragActive] = useState(false);
  const [pdfHotel, setPdfHotel] = useState('');
  const [pdfValidFrom, setPdfValidFrom] = useState('');
  const [pdfValidTo, setPdfValidTo] = useState('');

  // System spreadsheet state
  const [rows, setRows] = useState<RowData[]>(sampleData);
  const [columns, setColumns] = useState<ColumnDef[]>(defaultColumns);
  const [activeCell, setActiveCell] = useState<{ row: number; col: number } | null>(null);
  const [editingCell, setEditingCell] = useState<{ row: number; col: number } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColType, setNewColType] = useState<'text' | 'number' | 'dropdown' | 'date'>('text');
  const [newColWidth, setNewColWidth] = useState(120);
  const [newColOptions, setNewColOptions] = useState('');
  const [dragColIndex, setDragColIndex] = useState<number | null>(null);

  const tableRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);

  const visibleColumns = columns.filter(c => c.visible);

  useEffect(() => {
    if (saveStatus === 'saving') {
      const timer = setTimeout(() => setSaveStatus('saved'), 600);
      return () => clearTimeout(timer);
    }
  }, [saveStatus]);

  const triggerSave = useCallback(() => { setSaveStatus('saving'); }, []);

  const updateCell = useCallback((rowIndex: number, colKey: string, value: string) => {
    setRows(prev => {
      const updated = [...prev];
      updated[rowIndex] = { ...updated[rowIndex], [colKey]: value };
      return updated;
    });
    triggerSave();
  }, [triggerSave]);

  const filteredRows: RowData[] = searchTerm
    ? rows.filter(r =>
        (r.hotelName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.area || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.category || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
    : rows;

  const startEditing = (row: number, col: number) => {
    const colDef = visibleColumns[col];
    if (!colDef) return;
    const currentValue = filteredRows[row]?.[colDef.key] || '';
    setEditingCell({ row, col });
    setEditValue(currentValue);
    setActiveCell({ row, col });
  };

  const stopEditing = useCallback(() => {
    if (editingCell) {
      const colDef = visibleColumns[editingCell.col];
      if (colDef) {
        const actualRowIndex = rows.findIndex(r => r.id === filteredRows[editingCell.row]?.id);
        if (actualRowIndex !== -1) {
          updateCell(actualRowIndex, colDef.key, editValue);
        }
      }
    }
    setEditingCell(null);
    setEditValue('');
  }, [editingCell, editValue, visibleColumns, rows, filteredRows, updateCell]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!activeCell) return;
    const { row, col } = activeCell;
    const maxRow = filteredRows.length - 1;
    const maxCol = visibleColumns.length - 1;

    if (editingCell) {
      if (e.key === 'Enter') { e.preventDefault(); stopEditing(); if (row < maxRow) setActiveCell({ row: row + 1, col }); }
      else if (e.key === 'Tab') {
        e.preventDefault(); stopEditing();
        if (e.shiftKey) { if (col > 0) setActiveCell({ row, col: col - 1 }); else if (row > 0) setActiveCell({ row: row - 1, col: maxCol }); }
        else { if (col < maxCol) setActiveCell({ row, col: col + 1 }); else if (row < maxRow) setActiveCell({ row: row + 1, col: 0 }); }
      } else if (e.key === 'Escape') { setEditingCell(null); setEditValue(''); }
      return;
    }

    switch (e.key) {
      case 'ArrowUp': e.preventDefault(); if (row > 0) setActiveCell({ row: row - 1, col }); break;
      case 'ArrowDown': e.preventDefault(); if (row < maxRow) setActiveCell({ row: row + 1, col }); break;
      case 'ArrowLeft': e.preventDefault(); if (col > 0) setActiveCell({ row, col: col - 1 }); break;
      case 'ArrowRight': e.preventDefault(); if (col < maxCol) setActiveCell({ row, col: col + 1 }); break;
      case 'Enter': e.preventDefault(); startEditing(row, col); break;
      case 'Tab':
        e.preventDefault();
        if (e.shiftKey) { if (col > 0) setActiveCell({ row, col: col - 1 }); else if (row > 0) setActiveCell({ row: row - 1, col: maxCol }); }
        else { if (col < maxCol) setActiveCell({ row, col: col + 1 }); else if (row < maxRow) setActiveCell({ row: row + 1, col: 0 }); }
        break;
      case 'Delete': case 'Backspace':
        e.preventDefault();
        { const colDef = visibleColumns[col]; const actualIdx = rows.findIndex(r => r.id === filteredRows[row]?.id);
          if (actualIdx !== -1 && colDef) updateCell(actualIdx, colDef.key, ''); }
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { startEditing(row, col); setEditValue(e.key); }
        break;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCell, editingCell, visibleColumns, rows, filteredRows, stopEditing, updateCell]);

  useEffect(() => {
    if (editingCell && inputRef.current) { inputRef.current.focus(); inputRef.current.select(); }
    if (editingCell && selectRef.current) { selectRef.current.focus(); }
  }, [editingCell]);

  const addNewRow = () => {
    setRows(prev => [...prev, createEmptyRow(columns)]);
    triggerSave();
    setTimeout(() => { if (tableRef.current) tableRef.current.scrollTop = tableRef.current.scrollHeight; }, 50);
  };

  const addMultipleRows = (count: number) => {
    const newRows = Array.from({ length: count }, () => createEmptyRow(columns));
    setRows(prev => [...prev, ...newRows]);
    triggerSave();
  };

  const deleteSelectedRows = () => {
    if (selectedRows.size === 0) return;
    setRows(prev => prev.filter(r => !selectedRows.has(r.id)));
    setSelectedRows(new Set());
    triggerSave();
  };

  const duplicateRow = (rowId: string) => {
    const sourceRow = rows.find(r => r.id === rowId);
    if (!sourceRow) return;
    const newRow = { ...sourceRow, id: Date.now().toString() + Math.random().toString(36).slice(2) };
    const idx = rows.findIndex(r => r.id === rowId);
    setRows(prev => [...prev.slice(0, idx + 1), newRow, ...prev.slice(idx + 1)]);
    triggerSave();
  };

  const toggleColumn = (key: string) => {
    setColumns(prev => prev.map(c => c.key === key ? { ...c, visible: !c.visible } : c));
  };

  const moveColumn = (fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= columns.length) return;
    setColumns(prev => {
      const next = [...prev];
      [next[fromIndex], next[toIndex]] = [next[toIndex], next[fromIndex]];
      return next;
    });
  };

  const addCustomColumn = () => {
    if (!newColName.trim()) return;
    const key = 'custom_' + Date.now().toString(36);
    const newCol: ColumnDef = {
      key, label: newColName.trim(), width: newColWidth, type: newColType, visible: true, custom: true,
      ...(newColType === 'dropdown' && newColOptions.trim() ? { options: newColOptions.split(',').map(o => o.trim()).filter(Boolean) } : {}),
    };
    setColumns(prev => [...prev, newCol]);
    setRows(prev => prev.map(r => ({ ...r, [key]: '' })));
    setNewColName(''); setNewColType('text'); setNewColWidth(120); setNewColOptions(''); setShowAddColumn(false);
    triggerSave();
  };

  const removeColumn = (key: string) => {
    setColumns(prev => prev.filter(c => c.key !== key));
    setRows(prev => prev.map(r => { const nr = { ...r }; delete nr[key]; return nr; }));
    triggerSave();
  };

  const renameColumn = (key: string, newLabel: string) => {
    setColumns(prev => prev.map(c => c.key === key ? { ...c, label: newLabel } : c));
  };

  const resizeColumn = (key: string, newWidth: number) => {
    setColumns(prev => prev.map(c => c.key === key ? { ...c, width: Math.max(60, newWidth) } : c));
  };

  const handleBulkPaste = () => {
    if (!pasteText.trim()) return;
    const lines = pasteText.trim().split('\n');
    const newRows: RowData[] = lines.map(line => {
      const cells = line.split('\t');
      const row = createEmptyRow(columns);
      visibleColumns.forEach((col, i) => { if (cells[i] !== undefined && col.key !== 'id') row[col.key] = cells[i].trim(); });
      return row;
    });
    setRows(prev => [...prev, ...newRows]);
    setShowPasteModal(false); setPasteText(''); triggerSave();
  };

  const toggleSelectRow = (id: string) => {
    setSelectedRows(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  };

  const toggleSelectAll = () => {
    if (selectedRows.size === filteredRows.length) setSelectedRows(new Set());
    else setSelectedRows(new Set(filteredRows.map(r => r.id)));
  };

  const handleColumnDragStart = (index: number) => { setDragColIndex(index); };
  const handleColumnDragOver = (e: React.DragEvent) => { e.preventDefault(); };
  const handleColumnDrop = (targetIndex: number) => {
    if (dragColIndex === null || dragColIndex === targetIndex) return;
    setColumns(prev => {
      const next = [...prev]; const [moved] = next.splice(dragColIndex, 1); next.splice(targetIndex, 0, moved); return next;
    });
    setDragColIndex(null);
  };

  const addSource = () => {
    if (!newSourceName.trim()) return;
    const id = 'custom_' + Date.now().toString(36);
    const newSrc: RateSource = {
      id, name: newSourceName.trim(), icon: '📌', type: newSourceType, color: 'gray',
      status: 'inactive', rateCount: 0,
    };
    setSources(prev => [...prev, newSrc]);
    setNewSourceName(''); setNewSourceType('custom'); setShowAddSource(false);
  };

  const removeSource = (id: string) => {
    setSources(prev => prev.filter(s => s.id !== id));
    if (activeSource === id) setActiveSource('system');
  };

  const getSourceColor = (source: RateSource) => {
    const colors: Record<string, string> = {
      blue: 'from-blue-500 to-blue-600 border-blue-300',
      green: 'from-green-500 to-green-600 border-green-300',
      yellow: 'from-yellow-500 to-yellow-600 border-yellow-300',
      purple: 'from-purple-500 to-purple-600 border-purple-300',
      orange: 'from-orange-500 to-orange-600 border-orange-300',
      red: 'from-red-500 to-red-600 border-red-300',
      gray: 'from-gray-500 to-gray-600 border-gray-300',
    };
    return colors[source.color] || colors.gray;
  };

  const getSourceBg = (source: RateSource) => {
    const colors: Record<string, string> = {
      blue: 'bg-blue-50 border-blue-200',
      green: 'bg-green-50 border-green-200',
      yellow: 'bg-yellow-50 border-yellow-200',
      purple: 'bg-purple-50 border-purple-200',
      orange: 'bg-orange-50 border-orange-200',
      red: 'bg-red-50 border-red-200',
      gray: 'bg-gray-50 border-gray-200',
    };
    return colors[source.color] || colors.gray;
  };

  // ===== RENDER CELL =====
  const renderCell = (row: RowData, rowIndex: number, colDef: ColumnDef, colIndex: number) => {
    const isActive = activeCell?.row === rowIndex && activeCell?.col === colIndex;
    const isEditing = editingCell?.row === rowIndex && editingCell?.col === colIndex;
    const value = row[colDef.key] || '';

    if (isEditing) {
      if (colDef.type === 'dropdown' && colDef.options) {
        return (
          <select ref={selectRef} value={editValue}
            onChange={(e) => { setEditValue(e.target.value); const actualIdx = rows.findIndex(r => r.id === row.id); if (actualIdx !== -1) updateCell(actualIdx, colDef.key, e.target.value); setEditingCell(null); }}
            onBlur={stopEditing}
            className="w-full h-full px-1 text-sm border-0 outline-none bg-white"
          >
            <option value="">--</option>
            {colDef.options.map(opt => (<option key={opt} value={opt}>{opt}</option>))}
          </select>
        );
      }
      if (colDef.type === 'date') {
        return (
          <input ref={inputRef} type="date" value={editValue}
            onChange={(e) => setEditValue(e.target.value)} onBlur={stopEditing}
            onKeyDown={(e) => { if (e.key === 'Enter') stopEditing(); if (e.key === 'Escape') { setEditingCell(null); setEditValue(''); } }}
            className="w-full h-full px-1 text-sm border-0 outline-none bg-white"
          />
        );
      }
      return (
        <input ref={inputRef} type={colDef.type === 'number' ? 'number' : 'text'} value={editValue}
          onChange={(e) => setEditValue(e.target.value)} onBlur={stopEditing}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); stopEditing(); }
            if (e.key === 'Escape') { setEditingCell(null); setEditValue(''); }
            if (e.key === 'Tab') {
              e.preventDefault(); stopEditing();
              const maxCol = visibleColumns.length - 1; const maxRow = filteredRows.length - 1;
              if (e.shiftKey) { if (colIndex > 0) setActiveCell({ row: rowIndex, col: colIndex - 1 }); else if (rowIndex > 0) setActiveCell({ row: rowIndex - 1, col: maxCol }); }
              else { if (colIndex < maxCol) setActiveCell({ row: rowIndex, col: colIndex + 1 }); else if (rowIndex < maxRow) setActiveCell({ row: rowIndex + 1, col: 0 }); }
            }
          }}
          className="w-full h-full px-1 text-sm border-0 outline-none bg-white"
        />
      );
    }

    let displayValue = value;
    if (colDef.type === 'date' && value) {
      try { displayValue = new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); } catch { displayValue = value; }
    }
    if (colDef.type === 'number' && value) { displayValue = Number(value).toLocaleString(); }

    return (
      <div
        className={`w-full h-full px-2 py-1 text-sm cursor-cell truncate flex items-center
          ${isActive ? '' : 'hover:bg-blue-50'}
          ${colDef.type === 'number' ? 'justify-end font-mono' : ''}
          ${colDef.key === 'priority' && value === 'Preferred' ? 'text-amber-700 font-semibold' : ''}
          ${colDef.key === 'category' ? 'text-center' : ''}
        `}
        onDoubleClick={() => startEditing(rowIndex, colIndex)}
        onClick={() => setActiveCell({ row: rowIndex, col: colIndex })}
      >
        {displayValue || <span className="text-gray-300">—</span>}
      </div>
    );
  };

  // ===== RENDER SOURCE TABS =====
  const renderSourceTabs = () => (
    <div className="bg-white border-b border-gray-200">
      {/* Header */}
      <div className="px-6 pt-5 pb-3">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-2xl">🏨</span>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">HOTEL RATE MANAGEMENT</h1>
        </div>
        <p className="text-sm text-gray-500 ml-10">Select a source to view or add hotel rates</p>
      </div>

      {/* Source Tabs */}
      <div className="px-6 pb-0 flex items-end gap-2 overflow-x-auto">
        {sources.map((source) => (
          <button
            key={source.id}
            onClick={() => setActiveSource(source.id)}
            className={`group relative flex items-center gap-2 px-5 py-3 rounded-t-xl text-sm font-semibold transition-all border-2 border-b-0 min-w-fit
              ${activeSource === source.id
                ? `bg-white border-gray-300 text-gray-800 shadow-sm -mb-px z-10`
                : `bg-gray-50 border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100`
              }`}
          >
            <span className="text-lg">{source.icon}</span>
            <span className="whitespace-nowrap">{source.name}</span>
            {source.status === 'active' && (
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            )}
            {source.rateCount > 0 && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold
                ${activeSource === source.id ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-600'}`}>
                {source.rateCount}
              </span>
            )}
            {/* Remove custom source */}
            {!['system', 'excel', 'google', 'url', 'http', 'pdf'].includes(source.id) && (
              <span
                onClick={(e) => { e.stopPropagation(); removeSource(source.id); }}
                className="ml-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
              >✕</span>
            )}
          </button>
        ))}

        {/* Add Options + */}
        <button
          onClick={() => setShowAddSource(true)}
          className="flex items-center gap-1.5 px-4 py-3 rounded-t-xl text-sm font-bold text-blue-600 hover:bg-blue-50 border-2 border-transparent border-b-0 transition min-w-fit"
        >
          <span className="text-lg">＋</span>
          <span>Add Options</span>
        </button>
      </div>
    </div>
  );

  // ===== RENDER SYSTEM SPREADSHEET =====
  const renderSystemView = () => (
    <div className="flex flex-col flex-1 min-h-0" onKeyDown={handleKeyDown} tabIndex={0}>
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={addNewRow} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition flex items-center gap-1.5">
            <span className="text-base">+</span> Add Row
          </button>
          <div className="relative group">
            <button className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100 transition">+ Multiple ▾</button>
            <div className="absolute top-full left-0 mt-1 bg-white border rounded-lg shadow-xl z-30 hidden group-hover:block min-w-[140px]">
              {[5, 10, 20, 50].map(n => (
                <button key={n} onClick={() => addMultipleRows(n)} className="block w-full text-left px-4 py-2 text-sm hover:bg-blue-50">+ {n} rows</button>
              ))}
            </div>
          </div>

          <div className="w-px h-6 bg-gray-300 mx-1" />

          <button onClick={() => setShowPasteModal(true)} className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 transition flex items-center gap-1.5">
            📋 Paste from Excel
          </button>

          <div className="w-px h-6 bg-gray-300 mx-1" />

          {selectedRows.size > 0 && (
            <>
              <button onClick={deleteSelectedRows} className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition flex items-center gap-1.5">
                🗑 Delete ({selectedRows.size})
              </button>
              <div className="w-px h-6 bg-gray-300 mx-1" />
            </>
          )}

          <button
            onClick={() => setShowColumnPanel(!showColumnPanel)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5 ${showColumnPanel ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}
          >
            ⚙️ Columns ({visibleColumns.length}/{columns.length})
          </button>

          <div className="flex-1" />

          {/* Save status */}
          {saveStatus === 'saving' ? (
            <span className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full flex items-center gap-1">
              <span className="animate-spin text-xs">⏳</span> Saving...
            </span>
          ) : (
            <span className="text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-full flex items-center gap-1">
              ✅ Saved
            </span>
          )}

          <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">{rows.length} rows</span>

          <div className="relative">
            <input type="text" placeholder="🔍 Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-48"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">✕</button>
            )}
          </div>
        </div>
      </div>

      {/* Column Panel */}
      {showColumnPanel && (
        <div className="bg-white border-b-2 border-indigo-200 shadow-inner">
          <div className="px-4 py-3">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <h3 className="text-sm font-bold text-indigo-800 uppercase tracking-wide">⚙️ Column Manager</h3>
                <span className="text-xs text-gray-500">Drag • Toggle • Rename</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowAddColumn(!showAddColumn)} className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-xs font-semibold hover:bg-indigo-700 transition">+ Add Column</button>
                <button onClick={() => { setColumns(defaultColumns); triggerSave(); }} className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-md text-xs font-medium hover:bg-gray-200 transition">↺ Reset</button>
                <button onClick={() => setColumns(prev => prev.map(c => ({ ...c, visible: true })))} className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-md text-xs font-medium hover:bg-gray-200 transition">Show All</button>
                <button onClick={() => setColumns(prev => prev.map(c => ({ ...c, visible: false })))} className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-md text-xs font-medium hover:bg-gray-200 transition">Hide All</button>
                <button onClick={() => setShowColumnPanel(false)} className="text-gray-400 hover:text-gray-600 text-lg ml-2">✕</button>
              </div>
            </div>

            {showAddColumn && (
              <div className="mb-4 p-4 bg-indigo-50 rounded-xl border-2 border-indigo-200">
                <h4 className="text-sm font-bold text-indigo-800 mb-3">➕ ADD NEW COLUMN</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Column Name *</label>
                    <input type="text" value={newColName} onChange={(e) => setNewColName(e.target.value)} placeholder="e.g. Surcharge"
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Type</label>
                    <select value={newColType} onChange={(e) => setNewColType(e.target.value as 'text' | 'number' | 'dropdown' | 'date')}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-indigo-500 focus:outline-none">
                      <option value="text">Text</option><option value="number">Number</option><option value="dropdown">Dropdown</option><option value="date">Date</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Width (px)</label>
                    <input type="number" value={newColWidth} onChange={(e) => setNewColWidth(Number(e.target.value))} min={60} max={400}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" />
                  </div>
                  {newColType === 'dropdown' && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1">Options (comma sep.)</label>
                      <input type="text" value={newColOptions} onChange={(e) => setNewColOptions(e.target.value)} placeholder="A, B, C"
                        className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-indigo-500 focus:outline-none" />
                    </div>
                  )}
                  <div className="flex items-end gap-2">
                    <button onClick={addCustomColumn} disabled={!newColName.trim()} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-40">✅ Add</button>
                    <button onClick={() => { setShowAddColumn(false); setNewColName(''); setNewColOptions(''); }} className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-300 transition">Cancel</button>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
              {columns.map((col, idx) => (
                <div key={col.key} draggable onDragStart={() => handleColumnDragStart(idx)} onDragOver={(e) => handleColumnDragOver(e)} onDrop={() => handleColumnDrop(idx)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition cursor-grab active:cursor-grabbing
                    ${col.visible ? 'bg-white border-indigo-200 hover:border-indigo-400' : 'bg-gray-100 border-gray-200 opacity-60'}
                    ${dragColIndex === idx ? 'ring-2 ring-indigo-500 shadow-lg scale-105' : ''}`}
                >
                  <span className="text-gray-400 text-xs cursor-grab">⠿</span>
                  <button onClick={() => toggleColumn(col.key)}
                    className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold transition ${col.visible ? 'bg-indigo-600 text-white' : 'bg-gray-300 text-gray-500'}`}>
                    {col.visible ? '✓' : ''}
                  </button>
                  <span className={`text-xs font-semibold flex-1 truncate ${col.visible ? 'text-gray-800' : 'text-gray-400'}`}>{col.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium
                    ${col.type === 'dropdown' ? 'bg-purple-100 text-purple-600' : ''}
                    ${col.type === 'number' ? 'bg-green-100 text-green-600' : ''}
                    ${col.type === 'date' ? 'bg-orange-100 text-orange-600' : ''}
                    ${col.type === 'text' ? 'bg-blue-100 text-blue-600' : ''}`}>
                    {col.type === 'dropdown' ? '▾' : col.type === 'number' ? '#' : col.type === 'date' ? '📅' : 'Aa'}
                  </span>
                  <div className="flex flex-col gap-0">
                    <button onClick={() => moveColumn(idx, 'up')} disabled={idx === 0} className="text-[10px] text-gray-400 hover:text-indigo-600 disabled:opacity-20 leading-none">▲</button>
                    <button onClick={() => moveColumn(idx, 'down')} disabled={idx === columns.length - 1} className="text-[10px] text-gray-400 hover:text-indigo-600 disabled:opacity-20 leading-none">▼</button>
                  </div>
                  <div className="relative group/w">
                    <button className="text-[10px] text-gray-400 hover:text-indigo-600">↔</button>
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover/w:block bg-white border rounded-lg shadow-xl p-2 z-40 min-w-[120px]">
                      <p className="text-[10px] text-gray-500 mb-1">Width: {col.width}px</p>
                      <input type="range" min={60} max={400} value={col.width} onChange={(e) => resizeColumn(col.key, Number(e.target.value))} className="w-full h-1 accent-indigo-600" />
                    </div>
                  </div>
                  <div className="relative group/r">
                    <button className="text-[10px] text-gray-400 hover:text-indigo-600">✏️</button>
                    <div className="absolute bottom-full right-0 mb-1 hidden group-hover/r:block bg-white border rounded-lg shadow-xl p-2 z-40 min-w-[160px]">
                      <p className="text-[10px] text-gray-500 mb-1">Rename Column</p>
                      <input type="text" defaultValue={col.label}
                        onBlur={(e) => renameColumn(col.key, e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') renameColumn(col.key, (e.target as HTMLInputElement).value); }}
                        className="w-full px-2 py-1 text-xs border rounded focus:outline-none focus:border-indigo-500" />
                    </div>
                  </div>
                  {col.custom && (
                    <button onClick={() => removeColumn(col.key)} className="text-xs text-red-400 hover:text-red-600 hover:bg-red-50 rounded p-0.5 transition" title="Remove column">✕</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Spreadsheet Table */}
      <div className="flex-1 overflow-auto bg-gray-50" ref={tableRef}>
        <div className="inline-block min-w-full">
          <table className="border-collapse" style={{ minWidth: '100%' }}>
            <thead className="sticky top-0 z-20">
              <tr className="bg-gray-100 border-b-2 border-gray-300">
                <th className="sticky left-0 z-30 bg-gray-200 border-r border-gray-300 w-14 min-w-[56px]">
                  <div className="flex items-center justify-center h-9">
                    <input type="checkbox" checked={selectedRows.size === filteredRows.length && filteredRows.length > 0}
                      onChange={toggleSelectAll} className="rounded border-gray-400 text-blue-600 focus:ring-blue-500" />
                  </div>
                </th>
                <th className="sticky bg-gray-200 border-r border-gray-300 w-10 min-w-[40px] z-20" style={{ left: '56px' }}>
                  <div className="h-9 flex items-center justify-center text-xs text-gray-500 font-semibold">#</div>
                </th>
                {visibleColumns.map((col) => (
                  <th key={col.key} className="border-r border-gray-300 bg-gray-100 select-none" style={{ width: col.width, minWidth: col.width }}>
                    <div className="h-9 flex items-center px-2 text-xs font-bold text-gray-700 uppercase tracking-wide whitespace-nowrap">
                      {col.label}
                      {col.type === 'dropdown' && <span className="ml-1 text-gray-400">▾</span>}
                    </div>
                  </th>
                ))}
                <th className="bg-gray-100 border-r border-gray-300 w-12 min-w-[48px]">
                  <div className="h-9 flex items-center justify-center text-xs text-gray-500">⋮</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row, rowIndex) => (
                <tr key={row.id}
                  className={`border-b border-gray-200 ${selectedRows.has(row.id) ? 'bg-blue-50' : rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-blue-50/40 transition-colors`}
                >
                  <td className="sticky left-0 z-10 bg-inherit border-r border-gray-200">
                    <div className="flex items-center justify-center h-8">
                      <input type="checkbox" checked={selectedRows.has(row.id)} onChange={() => toggleSelectRow(row.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    </div>
                  </td>
                  <td className="sticky bg-inherit border-r border-gray-200 z-10" style={{ left: '56px' }}>
                    <div className="h-8 flex items-center justify-center text-xs text-gray-400 font-mono">{rowIndex + 1}</div>
                  </td>
                  {visibleColumns.map((col, colIndex) => (
                    <td key={col.key}
                      className={`border-r border-gray-200 p-0 ${activeCell?.row === rowIndex && activeCell?.col === colIndex ? 'ring-2 ring-blue-500 ring-inset bg-white z-10 relative' : ''}`}
                      style={{ width: col.width, minWidth: col.width, height: 32 }}
                    >
                      {renderCell(row, rowIndex, col, colIndex)}
                    </td>
                  ))}
                  <td className="border-r border-gray-200 p-0">
                    <div className="flex items-center justify-center h-8 gap-0.5">
                      <button onClick={() => duplicateRow(row.id)} title="Duplicate" className="p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded text-xs">📄</button>
                      <button onClick={() => { setRows(prev => prev.filter(r => r.id !== row.id)); triggerSave(); }} title="Delete" className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded text-xs">✕</button>
                    </div>
                  </td>
                </tr>
              ))}
              <tr className="border-b border-gray-200">
                <td colSpan={visibleColumns.length + 3} className="p-0">
                  <button onClick={addNewRow} className="w-full h-9 flex items-center justify-center gap-2 text-sm text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition font-medium">
                    <span className="text-lg leading-none">+</span> Click to add new row
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-white border-t-2 border-gray-200 px-4 py-2 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <span>Total: <strong className="text-gray-700">{rows.length}</strong> rates</span>
          <span>Columns: <strong className="text-gray-700">{visibleColumns.length}</strong>/{columns.length}</span>
          {searchTerm && <span>Filtered: <strong className="text-gray-700">{filteredRows.length}</strong></span>}
          {selectedRows.size > 0 && <span className="text-blue-600">Selected: <strong>{selectedRows.size}</strong></span>}
        </div>
        <div className="flex items-center gap-4">
          <span>Navigate: <kbd className="px-1.5 py-0.5 bg-gray-100 border rounded text-xs font-mono">↑↓←→</kbd></span>
          <span>Edit: <kbd className="px-1.5 py-0.5 bg-gray-100 border rounded text-xs font-mono">Enter</kbd></span>
          <span>Move: <kbd className="px-1.5 py-0.5 bg-gray-100 border rounded text-xs font-mono">Tab</kbd></span>
        </div>
      </div>
    </div>
  );

  // ===== RENDER EXCEL UPLOAD =====
  const renderExcelView = () => (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        {/* Upload Area */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault(); setDragActive(false);
            const files = e.dataTransfer.files;
            if (files.length > 0) {
              const file = files[0];
              setExcelFiles(prev => [...prev, { name: file.name, date: new Date().toLocaleDateString('en-GB'), rows: Math.floor(Math.random() * 200) + 50, status: 'Imported' }]);
              setSources(prev => prev.map(s => s.id === 'excel' ? { ...s, status: 'active', rateCount: s.rateCount + Math.floor(Math.random() * 50) + 10, lastSync: new Date().toLocaleTimeString() } : s));
            }
          }}
          className={`border-3 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer
            ${dragActive ? 'border-green-500 bg-green-50 scale-[1.02]' : 'border-gray-300 bg-gray-50 hover:border-green-400 hover:bg-green-50/50'}`}
        >
          <div className="text-5xl mb-4">📗</div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">Upload Excel Rate Sheet</h3>
          <p className="text-gray-500 mb-4">Drag & drop your .xlsx or .xls file here</p>
          <p className="text-sm text-gray-400 mb-6">or</p>
          <label className="px-6 py-3 bg-green-600 text-white rounded-xl font-semibold hover:bg-green-700 transition cursor-pointer inline-block">
            📂 Browse Files
            <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setExcelFiles(prev => [...prev, { name: file.name, date: new Date().toLocaleDateString('en-GB'), rows: Math.floor(Math.random() * 200) + 50, status: 'Imported' }]);
                setSources(prev => prev.map(s => s.id === 'excel' ? { ...s, status: 'active', rateCount: s.rateCount + Math.floor(Math.random() * 50) + 10, lastSync: new Date().toLocaleTimeString() } : s));
              }
            }} />
          </label>
          <p className="text-xs text-gray-400 mt-4">Supported: .xlsx, .xls, .csv • Max 10MB</p>
        </div>

        {/* Template Download */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📥</span>
            <div>
              <h4 className="font-semibold text-blue-800 text-sm">Download Template</h4>
              <p className="text-xs text-blue-600">Use our Excel template with correct column format</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
            Download .xlsx
          </button>
        </div>

        {/* Uploaded Files */}
        {excelFiles.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">📁 Uploaded Files</h3>
            <div className="space-y-3">
              {excelFiles.map((file, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📗</span>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">{file.name}</h4>
                      <p className="text-xs text-gray-500">Uploaded: {file.date} • {file.rows} rates imported</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs px-3 py-1 bg-green-100 text-green-700 rounded-full font-semibold">{file.status}</span>
                    <button onClick={() => setExcelFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500 transition">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ===== RENDER GOOGLE SPREADSHEET =====
  const renderGoogleView = () => (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        {/* Connect Sheet */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">📋</span>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Connect Google Spreadsheet</h3>
              <p className="text-sm text-gray-500">Link your Google Sheet to auto-import rates</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Google Sheet URL *</label>
              <input type="url" value={gSheetUrl} onChange={(e) => setGSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-yellow-500 focus:outline-none focus:ring-1 focus:ring-yellow-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Sheet Name / Tab</label>
                <input type="text" value={gSheetName} onChange={(e) => setGSheetName(e.target.value)}
                  placeholder="e.g. Hotel Rates 2026"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-yellow-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Auto Refresh</label>
                <select className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-yellow-500 focus:outline-none">
                  <option>Every 1 Hour</option>
                  <option>Every 6 Hours</option>
                  <option>Every 12 Hours</option>
                  <option>Daily</option>
                  <option>Manual Only</option>
                </select>
              </div>
            </div>
            <button
              onClick={() => {
                if (gSheetUrl.trim()) {
                  setGoogleSheets(prev => [...prev, { url: gSheetUrl, name: gSheetName || 'Sheet 1', status: 'Connected', lastSync: new Date().toLocaleTimeString() }]);
                  setSources(prev => prev.map(s => s.id === 'google' ? { ...s, status: 'active', rateCount: s.rateCount + Math.floor(Math.random() * 30) + 5, lastSync: new Date().toLocaleTimeString() } : s));
                  setGSheetUrl(''); setGSheetName('');
                }
              }}
              disabled={!gSheetUrl.trim()}
              className="w-full px-6 py-3 bg-yellow-500 text-white rounded-xl font-bold hover:bg-yellow-600 transition disabled:opacity-40 disabled:cursor-not-allowed text-sm"
            >
              🔗 Connect & Import Rates
            </button>
          </div>
        </div>

        {/* Connected Sheets */}
        {googleSheets.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">📋 Connected Sheets</h3>
            <div className="space-y-3">
              {googleSheets.map((sheet, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📋</span>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">{sheet.name}</h4>
                      <p className="text-xs text-gray-500 truncate max-w-md">{sheet.url}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">Last: {sheet.lastSync}</span>
                    <button className="px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-semibold hover:bg-yellow-200 transition">🔄 Sync</button>
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <button onClick={() => setGoogleSheets(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500 transition">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ===== RENDER URL SOURCE =====
  const renderUrlView = () => (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">🔗</span>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Add URL Source</h3>
              <p className="text-sm text-gray-500">Link to a portal or website with rate data</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Source Name *</label>
              <input type="text" value={newUrlName} onChange={(e) => setNewUrlName(e.target.value)}
                placeholder="e.g. Booking.com Rates, Supplier Portal"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">URL *</label>
              <input type="url" value={newUrl} onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://supplier-portal.com/rates/hotels"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Data Format</label>
                <select value={newUrlFormat} onChange={(e) => setNewUrlFormat(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-purple-500 focus:outline-none">
                  <option>JSON</option><option>XML</option><option>CSV</option><option>HTML (Scrape)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Refresh Interval</label>
                <select className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-purple-500 focus:outline-none">
                  <option>Every 30 Min</option><option>Every 1 Hour</option><option>Every 6 Hours</option><option>Daily</option><option>Manual</option>
                </select>
              </div>
            </div>
            <button
              onClick={() => {
                if (newUrl.trim() && newUrlName.trim()) {
                  setUrlSources(prev => [...prev, { url: newUrl, name: newUrlName, format: newUrlFormat, status: 'Connected', lastSync: new Date().toLocaleTimeString() }]);
                  setSources(prev => prev.map(s => s.id === 'url' ? { ...s, status: 'active', rateCount: s.rateCount + Math.floor(Math.random() * 40) + 10, lastSync: new Date().toLocaleTimeString() } : s));
                  setNewUrl(''); setNewUrlName(''); setNewUrlFormat('JSON');
                }
              }}
              disabled={!newUrl.trim() || !newUrlName.trim()}
              className="w-full px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition disabled:opacity-40 disabled:cursor-not-allowed text-sm"
            >
              🔗 Connect URL Source
            </button>
          </div>
        </div>

        {/* Connected URLs */}
        {urlSources.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">🔗 Connected URLs</h3>
            <div className="space-y-3">
              {urlSources.map((src, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🔗</span>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">{src.name}</h4>
                      <p className="text-xs text-gray-500 truncate max-w-md">{src.url}</p>
                      <span className="text-xs text-purple-600 font-medium">{src.format}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">Last: {src.lastSync}</span>
                    <button className="px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg text-xs font-semibold hover:bg-purple-200 transition">🔄 Sync</button>
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <button onClick={() => setUrlSources(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500 transition">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ===== RENDER HTTP / API =====
  const renderHttpView = () => (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">🔌</span>
            <div>
              <h3 className="text-lg font-bold text-gray-800">Connect HTTP / API</h3>
              <p className="text-sm text-gray-500">Connect external API endpoint to pull live rates</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">API Name *</label>
              <input type="text" value={apiName} onChange={(e) => setApiName(e.target.value)}
                placeholder="e.g. Supplier API, Hotel Portal API"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Endpoint URL *</label>
              <input type="url" value={apiEndpoint} onChange={(e) => setApiEndpoint(e.target.value)}
                placeholder="https://api.supplier.com/v1/hotel-rates"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Method</label>
                <select value={apiMethod} onChange={(e) => setApiMethod(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-orange-500 focus:outline-none">
                  <option>GET</option><option>POST</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">API Key</label>
                <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter API key"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-orange-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Refresh Rate</label>
                <select className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-orange-500 focus:outline-none">
                  <option>Real-time</option><option>Every 5 Min</option><option>Every 15 Min</option><option>Every 30 Min</option><option>Every 1 Hour</option>
                </select>
              </div>
            </div>

            {/* Headers */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Custom Headers (JSON)</label>
              <textarea placeholder='{"Authorization": "Bearer ...", "Content-Type": "application/json"}'
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm font-mono focus:border-orange-500 focus:outline-none h-20 resize-none" />
            </div>

            <div className="flex gap-3">
              <button className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition text-sm flex-1">
                🧪 Test Connection
              </button>
              <button
                onClick={() => {
                  if (apiEndpoint.trim() && apiName.trim()) {
                    setApiSources(prev => [...prev, { endpoint: apiEndpoint, name: apiName, method: apiMethod, apiKey: apiKey ? '••••••' : 'None', status: 'Connected', lastSync: new Date().toLocaleTimeString() }]);
                    setSources(prev => prev.map(s => s.id === 'http' ? { ...s, status: 'active', rateCount: s.rateCount + Math.floor(Math.random() * 60) + 20, lastSync: 'Live' } : s));
                    setApiEndpoint(''); setApiName(''); setApiKey(''); setApiMethod('GET');
                  }
                }}
                disabled={!apiEndpoint.trim() || !apiName.trim()}
                className="px-6 py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition disabled:opacity-40 disabled:cursor-not-allowed text-sm flex-1"
              >
                🔌 Connect API
              </button>
            </div>
          </div>
        </div>

        {/* Connected APIs */}
        {apiSources.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">🔌 Connected APIs</h3>
            <div className="space-y-3">
              {apiSources.map((api, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🔌</span>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">{api.name}</h4>
                      <p className="text-xs text-gray-500 truncate max-w-md">{api.endpoint}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 bg-orange-100 text-orange-700 rounded font-mono">{api.method}</span>
                        <span className="text-xs text-gray-400">Key: {api.apiKey}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">Last: {api.lastSync}</span>
                    <button className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg text-xs font-semibold hover:bg-orange-200 transition">🔄 Sync</button>
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <button onClick={() => setApiSources(prev => prev.filter((_, idx) => idx !== i))} className="text-gray-400 hover:text-red-500 transition">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ===== RENDER PDF UPLOAD =====
  const renderPdfView = () => (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        {/* Upload Area */}
        <div
          onDragOver={(e) => { e.preventDefault(); setPdfDragActive(true); }}
          onDragLeave={() => setPdfDragActive(false)}
          onDrop={(e) => {
            e.preventDefault(); setPdfDragActive(false);
            const files = e.dataTransfer.files;
            if (files.length > 0) {
              const file = files[0];
              setPdfFiles(prev => [...prev, {
                name: file.name, date: new Date().toLocaleDateString('en-GB'),
                pages: Math.floor(Math.random() * 20) + 1, hotel: pdfHotel || 'All Hotels',
                validFrom: pdfValidFrom || '2026-01-01', validTo: pdfValidTo || '2026-12-31',
                status: 'Imported'
              }]);
              setSources(prev => prev.map(s => s.id === 'pdf' ? { ...s, status: 'active', rateCount: s.rateCount + Math.floor(Math.random() * 30) + 5, lastSync: new Date().toLocaleTimeString() } : s));
              setPdfHotel(''); setPdfValidFrom(''); setPdfValidTo('');
            }
          }}
          className={`border-3 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer
            ${pdfDragActive ? 'border-red-500 bg-red-50 scale-[1.02]' : 'border-gray-300 bg-gray-50 hover:border-red-400 hover:bg-red-50/50'}`}
        >
          <div className="text-5xl mb-4">📄</div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">Upload PDF Rate Sheet</h3>
          <p className="text-gray-500 mb-4">Drag & drop your PDF rate contract here</p>
          <p className="text-sm text-gray-400 mb-6">or</p>
          <label className="px-6 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition cursor-pointer inline-block">
            📂 Browse PDF Files
            <input type="file" accept=".pdf" className="hidden" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setPdfFiles(prev => [...prev, {
                  name: file.name, date: new Date().toLocaleDateString('en-GB'),
                  pages: Math.floor(Math.random() * 20) + 1, hotel: pdfHotel || 'All Hotels',
                  validFrom: pdfValidFrom || '2026-01-01', validTo: pdfValidTo || '2026-12-31',
                  status: 'Imported'
                }]);
                setSources(prev => prev.map(s => s.id === 'pdf' ? { ...s, status: 'active', rateCount: s.rateCount + Math.floor(Math.random() * 30) + 5, lastSync: new Date().toLocaleTimeString() } : s));
                setPdfHotel(''); setPdfValidFrom(''); setPdfValidTo('');
              }
            }} />
          </label>
          <p className="text-xs text-gray-400 mt-4">Supported: .pdf • Max 25MB</p>
        </div>

        {/* PDF Details Form */}
        <div className="mt-6 bg-white border-2 border-gray-200 rounded-2xl p-6">
          <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-lg">📋</span> PDF Rate Details (Optional — fill before uploading)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Hotel Name</label>
              <select value={pdfHotel} onChange={(e) => setPdfHotel(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-red-500 focus:outline-none">
                <option value="">All Hotels</option>
                <option>Rove Marina</option>
                <option>Atlantis The Palm</option>
                <option>Citymax Bur Dubai</option>
                <option>JW Marriott Marquis</option>
                <option>Hilton Dubai Creek</option>
                <option>Novotel Al Barsha</option>
                <option>Jumeirah Beach Hotel</option>
                <option>Burj Al Arab</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Valid From</label>
              <input type="date" value={pdfValidFrom} onChange={(e) => setPdfValidFrom(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-red-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Valid To</label>
              <input type="date" value={pdfValidTo} onChange={(e) => setPdfValidTo(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-red-500 focus:outline-none" />
            </div>
          </div>
        </div>

        {/* Paste URL */}
        <div className="mt-4 bg-white border-2 border-gray-200 rounded-2xl p-6">
          <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span className="text-lg">🔗</span> Or Paste PDF URL
          </h4>
          <div className="flex gap-3">
            <input type="url" placeholder="https://supplier.com/rates/2026-contract.pdf"
              className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-red-500 focus:outline-none" />
            <button
              onClick={() => {
                setPdfFiles(prev => [...prev, {
                  name: 'Remote PDF Rate Sheet', date: new Date().toLocaleDateString('en-GB'),
                  pages: Math.floor(Math.random() * 15) + 3, hotel: pdfHotel || 'All Hotels',
                  validFrom: pdfValidFrom || '2026-01-01', validTo: pdfValidTo || '2026-12-31',
                  status: 'Fetched'
                }]);
                setSources(prev => prev.map(s => s.id === 'pdf' ? { ...s, status: 'active', rateCount: s.rateCount + Math.floor(Math.random() * 20) + 5, lastSync: new Date().toLocaleTimeString() } : s));
              }}
              className="px-6 py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition text-sm whitespace-nowrap">
              📥 Fetch PDF
            </button>
          </div>
        </div>

        {/* How PDF Processing Works */}
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <h4 className="font-semibold text-amber-800 text-sm mb-2">💡 How PDF Rate Processing Works</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 bg-amber-200 rounded-full flex items-center justify-center text-xs font-bold text-amber-800 flex-shrink-0">1</span>
              <p className="text-xs text-amber-700">Upload PDF rate contract from supplier</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 bg-amber-200 rounded-full flex items-center justify-center text-xs font-bold text-amber-800 flex-shrink-0">2</span>
              <p className="text-xs text-amber-700">System extracts rate tables from PDF</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 bg-amber-200 rounded-full flex items-center justify-center text-xs font-bold text-amber-800 flex-shrink-0">3</span>
              <p className="text-xs text-amber-700">Rates mapped to hotel, room type, meal plan</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-6 h-6 bg-amber-200 rounded-full flex items-center justify-center text-xs font-bold text-amber-800 flex-shrink-0">4</span>
              <p className="text-xs text-amber-700">Compared with other sources for best price</p>
            </div>
          </div>
        </div>

        {/* Uploaded PDFs */}
        {pdfFiles.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">📄 Uploaded PDFs</h3>
            <div className="space-y-3">
              {pdfFiles.map((file, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <span className="text-xl">📄</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">{file.name}</h4>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-gray-500">Uploaded: {file.date}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{file.pages} pages</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-blue-600 font-medium">{file.hotel}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                          {file.validFrom} → {file.validTo}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-3 py-1 rounded-full font-semibold
                      ${file.status === 'Imported' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                      {file.status}
                    </span>
                    <button className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition">
                      👁️ View
                    </button>
                    <button className="px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg text-xs font-semibold hover:bg-gray-100 transition">
                      🔄 Re-process
                    </button>
                    <button onClick={() => setPdfFiles(prev => prev.filter((_, idx) => idx !== i))}
                      className="text-gray-400 hover:text-red-500 transition">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ===== RENDER CUSTOM SOURCE =====
  const renderCustomView = (source: RateSource) => (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className={`border-2 rounded-2xl p-8 ${getSourceBg(source)}`}>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">{source.icon}</span>
            <div>
              <h3 className="text-lg font-bold text-gray-800">{source.name}</h3>
              <p className="text-sm text-gray-500">Custom rate source • Configure below</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Source URL / Endpoint</label>
              <input type="url" placeholder="https://..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-gray-500 focus:outline-none bg-white" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Format</label>
                <select className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-gray-500 focus:outline-none bg-white">
                  <option>JSON</option><option>XML</option><option>CSV</option><option>Excel</option><option>PDF</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Refresh</label>
                <select className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-gray-500 focus:outline-none bg-white">
                  <option>Manual</option><option>Every Hour</option><option>Daily</option>
                </select>
              </div>
            </div>

            {/* File Upload for custom */}
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center bg-white">
              <span className="text-3xl">📤</span>
              <p className="text-sm text-gray-600 mt-2 font-medium">Or upload a file for this source</p>
              <label className="mt-3 px-4 py-2 bg-gray-700 text-white rounded-lg text-sm font-semibold hover:bg-gray-800 transition cursor-pointer inline-block">
                Upload File
                <input type="file" className="hidden" />
              </label>
            </div>

            <button className="w-full px-6 py-3 bg-gray-700 text-white rounded-xl font-bold hover:bg-gray-800 transition text-sm">
              💾 Save Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ===== RENDER ACTIVE VIEW =====
  const renderActiveView = () => {
    const source = sources.find(s => s.id === activeSource);
    if (!source) return null;

    switch (source.type) {
      case 'system': return renderSystemView();
      case 'excel': return renderExcelView();
      case 'google': return renderGoogleView();
      case 'url': return renderUrlView();
      case 'http': return renderHttpView();
      case 'pdf': return renderPdfView();
      case 'custom': return renderCustomView(source);
      default: return renderCustomView(source);
    }
  };

  // ===== MAIN RENDER =====
  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Source Tabs */}
      {renderSourceTabs()}

      {/* Source Info Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-2.5 flex items-center justify-between">
        {sources.map(s => s.id === activeSource && (
          <div key={s.id} className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getSourceColor(s)} flex items-center justify-center text-white text-sm`}>
              {s.icon}
            </div>
            <div>
              <span className="text-sm font-bold text-gray-800">{s.name}</span>
              <span className="text-xs text-gray-500 ml-3">
                {s.status === 'active' ? '🟢 Active' : '⚪ Inactive'} • {s.rateCount} rates
                {s.lastSync && ` • Last sync: ${s.lastSync}`}
              </span>
            </div>
          </div>
        ))}
        <div className="flex items-center gap-2">
          {activeSource !== 'system' && (
            <button className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-semibold hover:bg-blue-100 transition">
              🔄 Refresh Rates
            </button>
          )}
        </div>
      </div>

      {/* Active View */}
      {renderActiveView()}

      {/* Add Source Modal */}
      {showAddSource && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full">
            <div className="p-6 border-b flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-800">＋ Add New Rate Source</h3>
                <p className="text-sm text-gray-500 mt-1">Add a custom source to import rates</p>
              </div>
              <button onClick={() => setShowAddSource(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Source Name *</label>
                <input type="text" value={newSourceName} onChange={(e) => setNewSourceName(e.target.value)}
                  placeholder="e.g. Expedia Rates, Hotelbeds, Manual Contracts"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-sm focus:border-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Source Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { type: 'excel' as const, icon: '📗', label: 'Excel Upload', desc: 'Upload .xlsx files' },
                    { type: 'google' as const, icon: '📋', label: 'Google Sheet', desc: 'Link Google Sheets' },
                    { type: 'url' as const, icon: '🔗', label: 'URL / Portal', desc: 'Web portal link' },
                    { type: 'http' as const, icon: '🔌', label: 'HTTP / API', desc: 'REST API endpoint' },
                    { type: 'pdf' as const, icon: '📄', label: 'PDF Upload', desc: 'Upload PDF contracts' },
                    { type: 'custom' as const, icon: '📌', label: 'Custom', desc: 'Other source type' },
                  ].map(opt => (
                    <button key={opt.type}
                      onClick={() => setNewSourceType(opt.type)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 transition text-left
                        ${newSourceType === opt.type ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <span className="text-2xl">{opt.icon}</span>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{opt.label}</p>
                        <p className="text-xs text-gray-500">{opt.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-6 border-t bg-gray-50 rounded-b-2xl flex gap-3">
              <button onClick={() => { setShowAddSource(false); setNewSourceName(''); }}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition font-semibold text-sm">Cancel</button>
              <button onClick={addSource} disabled={!newSourceName.trim()}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-bold text-sm disabled:opacity-40 disabled:cursor-not-allowed">
                ＋ Add Source
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Paste from Excel Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full">
            <div className="p-5 border-b flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-800">📋 Paste from Excel</h3>
                <p className="text-sm text-gray-500 mt-1">Copy rows from Excel and paste below (tab-separated)</p>
              </div>
              <button onClick={() => setShowPasteModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <div className="p-5">
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-2 font-medium">Expected column order:</p>
                <div className="flex flex-wrap gap-1">
                  {visibleColumns.map((col, i) => (
                    <span key={col.key} className="text-xs bg-gray-100 px-2 py-1 rounded border">{i + 1}. {col.label}</span>
                  ))}
                </div>
              </div>
              <textarea value={pasteText} onChange={(e) => setPasteText(e.target.value)}
                placeholder="Paste your Excel data here..."
                className="w-full h-48 px-4 py-3 border-2 border-gray-300 rounded-lg text-sm font-mono focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
              />
              <span className="text-xs text-gray-400">{pasteText.trim() ? `${pasteText.trim().split('\n').length} row(s) detected` : 'No data'}</span>
            </div>
            <div className="p-5 border-t bg-gray-50 rounded-b-2xl flex gap-3">
              <button onClick={() => { setShowPasteModal(false); setPasteText(''); }}
                className="flex-1 px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold text-sm">Cancel</button>
              <button onClick={handleBulkPaste} disabled={!pasteText.trim()}
                className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold text-sm disabled:opacity-50">
                ✅ Import {pasteText.trim() ? `${pasteText.trim().split('\n').length} rows` : ''}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
