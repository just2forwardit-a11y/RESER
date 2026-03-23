import { useState, useRef, useEffect, useCallback } from 'react';

// ===== TYPES =====
export interface ColumnDef {
  key: string;
  label: string;
  width: number;
  type: 'text' | 'dropdown' | 'number' | 'date';
  options?: string[];
  visible: boolean;
  custom?: boolean;
}

export interface RateSource {
  id: string;
  name: string;
  icon: string;
  type: 'system' | 'excel' | 'google' | 'url' | 'http' | 'pdf' | 'custom';
  color: string;
  status: 'active' | 'inactive' | 'error';
  lastSync?: string;
  rateCount: number;
}

export type RowData = Record<string, string>;

export const createEmptyRow = (cols: ColumnDef[]): RowData => {
  const row: RowData = { id: Date.now().toString() + Math.random().toString(36).slice(2) };
  cols.forEach(c => { row[c.key] = ''; });
  return row;
};

const defaultSources: RateSource[] = [
  { id: 'system', name: 'System Inbuilt', icon: '📊', type: 'system', color: 'blue', status: 'active', lastSync: 'Live', rateCount: 0 },
  { id: 'excel', name: 'Excel Sheet', icon: '📗', type: 'excel', color: 'green', status: 'inactive', rateCount: 0 },
  { id: 'google', name: 'Google Spreadsheet', icon: '📋', type: 'google', color: 'yellow', status: 'inactive', rateCount: 0 },
  { id: 'url', name: 'URL', icon: '🔗', type: 'url', color: 'purple', status: 'inactive', rateCount: 0 },
  { id: 'http', name: 'HTTP / API', icon: '🔌', type: 'http', color: 'orange', status: 'inactive', rateCount: 0 },
  { id: 'pdf', name: 'PDF', icon: '📄', type: 'pdf', color: 'red', status: 'inactive', rateCount: 0 },
];

interface Props {
  title: string;
  titleIcon: string;
  titleColor: string;
  columns: ColumnDef[];
  sampleData: RowData[];
  templateColumns?: string[];
}

export default function RateSpreadsheet({ title, titleIcon, titleColor, columns: defaultColumns, sampleData, templateColumns: externalTemplateColumns }: Props) {
  const [activeSource, setActiveSource] = useState<string>('system');
  const [sources, setSources] = useState<RateSource[]>(defaultSources.map((s, i) => i === 0 ? { ...s, rateCount: sampleData.length } : s));
  const [showAddSource, setShowAddSource] = useState(false);
  const [newSourceName, setNewSourceName] = useState('');
  const [newSourceType, setNewSourceType] = useState<'excel' | 'google' | 'url' | 'http' | 'pdf' | 'custom'>('custom');

  const [excelFiles, setExcelFiles] = useState<{ name: string; date: string; rows: number; status: string }[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [googleSheets, setGoogleSheets] = useState<{ url: string; name: string; status: string; lastSync: string }[]>([]);
  const [gSheetUrl, setGSheetUrl] = useState('');
  const [gSheetName, setGSheetName] = useState('');
  const [urlSources, setUrlSources] = useState<{ url: string; name: string; format: string; status: string; lastSync: string }[]>([]);
  const [newUrl, setNewUrl] = useState('');
  const [newUrlName, setNewUrlName] = useState('');
  const [newUrlFormat, setNewUrlFormat] = useState('JSON');
  const [apiSources, setApiSources] = useState<{ endpoint: string; name: string; method: string; apiKey: string; status: string; lastSync: string }[]>([]);
  const [apiEndpoint, setApiEndpoint] = useState('');
  const [apiName, setApiName] = useState('');
  const [apiMethod, setApiMethod] = useState('GET');
  const [apiKey, setApiKey] = useState('');
  const [pdfFiles, setPdfFiles] = useState<{ name: string; date: string; pages: number; status: string }[]>([]);
  const [pdfDragActive, setPdfDragActive] = useState(false);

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
    ? rows.filter(r => Object.values(r).some(v => v.toLowerCase().includes(searchTerm.toLowerCase())))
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
        if (actualRowIndex !== -1) updateCell(actualRowIndex, colDef.key, editValue);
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

  const addNewRow = () => { setRows(prev => [...prev, createEmptyRow(columns)]); triggerSave(); setTimeout(() => { if (tableRef.current) tableRef.current.scrollTop = tableRef.current.scrollHeight; }, 50); };
  const addMultipleRows = (count: number) => { setRows(prev => [...prev, ...Array.from({ length: count }, () => createEmptyRow(columns))]); triggerSave(); };
  const deleteSelectedRows = () => { if (selectedRows.size === 0) return; setRows(prev => prev.filter(r => !selectedRows.has(r.id))); setSelectedRows(new Set()); triggerSave(); };
  const duplicateRow = (rowId: string) => { const sr = rows.find(r => r.id === rowId); if (!sr) return; const nr = { ...sr, id: Date.now().toString() + Math.random().toString(36).slice(2) }; const idx = rows.findIndex(r => r.id === rowId); setRows(prev => [...prev.slice(0, idx + 1), nr, ...prev.slice(idx + 1)]); triggerSave(); };
  const toggleColumn = (key: string) => { setColumns(prev => prev.map(c => c.key === key ? { ...c, visible: !c.visible } : c)); };
  const moveColumn = (fromIndex: number, direction: 'up' | 'down') => { const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1; if (toIndex < 0 || toIndex >= columns.length) return; setColumns(prev => { const next = [...prev]; [next[fromIndex], next[toIndex]] = [next[toIndex], next[fromIndex]]; return next; }); };
  const addCustomColumn = () => { if (!newColName.trim()) return; const key = 'custom_' + Date.now().toString(36); const newCol: ColumnDef = { key, label: newColName.trim(), width: newColWidth, type: newColType, visible: true, custom: true, ...(newColType === 'dropdown' && newColOptions.trim() ? { options: newColOptions.split(',').map(o => o.trim()).filter(Boolean) } : {}) }; setColumns(prev => [...prev, newCol]); setRows(prev => prev.map(r => ({ ...r, [key]: '' }))); setNewColName(''); setNewColType('text'); setNewColWidth(120); setNewColOptions(''); setShowAddColumn(false); triggerSave(); };
  const removeColumn = (key: string) => { setColumns(prev => prev.filter(c => c.key !== key)); setRows(prev => prev.map(r => { const nr = { ...r }; delete nr[key]; return nr; })); triggerSave(); };
  const renameColumn = (key: string, newLabel: string) => { setColumns(prev => prev.map(c => c.key === key ? { ...c, label: newLabel } : c)); };
  const resizeColumn = (key: string, newWidth: number) => { setColumns(prev => prev.map(c => c.key === key ? { ...c, width: Math.max(60, newWidth) } : c)); };
  const handleBulkPaste = () => { if (!pasteText.trim()) return; const lines = pasteText.trim().split('\n'); const newRows: RowData[] = lines.map(line => { const cells = line.split('\t'); const row = createEmptyRow(columns); visibleColumns.forEach((col, i) => { if (cells[i] !== undefined && col.key !== 'id') row[col.key] = cells[i].trim(); }); return row; }); setRows(prev => [...prev, ...newRows]); setShowPasteModal(false); setPasteText(''); triggerSave(); };
  const toggleSelectRow = (id: string) => { setSelectedRows(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; }); };
  const toggleSelectAll = () => { if (selectedRows.size === filteredRows.length) setSelectedRows(new Set()); else setSelectedRows(new Set(filteredRows.map(r => r.id))); };
  const handleColumnDragStart = (index: number) => { setDragColIndex(index); };
  const handleColumnDragOver = (e: React.DragEvent) => { e.preventDefault(); };
  const handleColumnDrop = (targetIndex: number) => { if (dragColIndex === null || dragColIndex === targetIndex) return; setColumns(prev => { const next = [...prev]; const [moved] = next.splice(dragColIndex, 1); next.splice(targetIndex, 0, moved); return next; }); setDragColIndex(null); };
  const addSource = () => { if (!newSourceName.trim()) return; const id = 'custom_' + Date.now().toString(36); const newSrc: RateSource = { id, name: newSourceName.trim(), icon: '📌', type: newSourceType, color: 'gray', status: 'inactive', rateCount: 0 }; setSources(prev => [...prev, newSrc]); setNewSourceName(''); setNewSourceType('custom'); setShowAddSource(false); };
  const removeSource = (id: string) => { const src = sources.find(s => s.id === id); if (src && ['system', 'excel', 'google', 'url', 'http', 'pdf'].includes(src.id)) return; setSources(prev => prev.filter(s => s.id !== id)); if (activeSource === id) setActiveSource('system'); };

  const getSourceColor = (source: RateSource) => {
    const colors: Record<string, string> = { blue: 'from-blue-500 to-blue-600 border-blue-300', green: 'from-green-500 to-green-600 border-green-300', yellow: 'from-yellow-500 to-yellow-600 border-yellow-300', purple: 'from-purple-500 to-purple-600 border-purple-300', orange: 'from-orange-500 to-orange-600 border-orange-300', red: 'from-red-500 to-red-600 border-red-300', gray: 'from-gray-500 to-gray-600 border-gray-300' };
    return colors[source.color] || colors.gray;
  };

  const getSourceBg = (source: RateSource) => {
    const colors: Record<string, string> = { blue: 'bg-blue-50 border-blue-200', green: 'bg-green-50 border-green-200', yellow: 'bg-yellow-50 border-yellow-200', purple: 'bg-purple-50 border-purple-200', orange: 'bg-orange-50 border-orange-200', red: 'bg-red-50 border-red-200', gray: 'bg-gray-50 border-gray-200' };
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
          ${isActive ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'}`}
        onClick={() => setActiveCell({ row: rowIndex, col: colIndex })}
        onDoubleClick={() => startEditing(rowIndex, colIndex)}
      >
        {displayValue}
      </div>
    );
  };

  // ===== RENDER SPREADSHEET =====
  const renderSpreadsheet = () => (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 border-b flex-wrap">
        <button onClick={addNewRow} className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded hover:bg-green-700">+ Row</button>
        <div className="relative group">
          <button className="px-3 py-1.5 bg-green-100 text-green-800 text-xs font-bold rounded hover:bg-green-200">+ Multiple ▾</button>
          <div className="absolute hidden group-hover:block top-full left-0 mt-1 bg-white border rounded shadow-lg z-50">
            {[5, 10, 20, 50].map(n => (
              <button key={n} onClick={() => addMultipleRows(n)} className="block w-full px-4 py-2 text-sm text-left hover:bg-gray-100">{n} rows</button>
            ))}
          </div>
        </div>
        <button onClick={() => setShowPasteModal(true)} className="px-3 py-1.5 bg-blue-100 text-blue-800 text-xs font-bold rounded hover:bg-blue-200">📋 Paste</button>
        {selectedRows.size > 0 && (
          <button onClick={deleteSelectedRows} className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded hover:bg-red-700">🗑 Delete ({selectedRows.size})</button>
        )}
        <div className="flex-1" />
        <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="🔍 Search..." className="px-3 py-1.5 border rounded text-sm w-48" />
        <button onClick={() => setShowColumnPanel(!showColumnPanel)} className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs font-bold rounded hover:bg-gray-300">
          ⚙️ Columns ({visibleColumns.length}/{columns.length})
        </button>
        <div className={`text-xs font-medium px-2 py-1 rounded ${saveStatus === 'saved' ? 'text-green-600 bg-green-50' : 'text-orange-600 bg-orange-50'}`}>
          {saveStatus === 'saved' ? '✅ Saved' : '⏳ Saving...'}
        </div>
      </div>

      {/* Column Panel */}
      {showColumnPanel && (
        <div className="bg-white border-b shadow-lg max-h-80 overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm">Column Manager</h3>
            <div className="flex gap-2">
              <button onClick={() => setColumns(prev => prev.map(c => ({ ...c, visible: true })))} className="text-xs text-blue-600 hover:underline">Show All</button>
              <button onClick={() => setColumns(prev => prev.map(c => ({ ...c, visible: false })))} className="text-xs text-red-600 hover:underline">Hide All</button>
              <button onClick={() => setShowAddColumn(true)} className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded">+ Add Column</button>
              <button onClick={() => setShowColumnPanel(false)} className="text-xs text-gray-500 hover:text-gray-700">✕</button>
            </div>
          </div>
          {showAddColumn && (
            <div className="mb-3 p-3 bg-blue-50 rounded border border-blue-200">
              <div className="grid grid-cols-4 gap-2 mb-2">
                <input value={newColName} onChange={e => setNewColName(e.target.value)} placeholder="Column Name" className="px-2 py-1 border rounded text-sm" />
                <select value={newColType} onChange={e => setNewColType(e.target.value as any)} className="px-2 py-1 border rounded text-sm">
                  <option value="text">Text</option><option value="number">Number</option><option value="dropdown">Dropdown</option><option value="date">Date</option>
                </select>
                <input type="number" value={newColWidth} onChange={e => setNewColWidth(Number(e.target.value))} placeholder="Width" className="px-2 py-1 border rounded text-sm" />
                <button onClick={addCustomColumn} className="bg-blue-600 text-white text-sm rounded hover:bg-blue-700">Add</button>
              </div>
              {newColType === 'dropdown' && (
                <input value={newColOptions} onChange={e => setNewColOptions(e.target.value)} placeholder="Options (comma separated)" className="w-full px-2 py-1 border rounded text-sm" />
              )}
            </div>
          )}
          <div className="grid grid-cols-1 gap-1">
            {columns.map((col, i) => (
              <div key={col.key} className={`flex items-center gap-2 px-2 py-1.5 rounded text-sm ${col.visible ? 'bg-green-50' : 'bg-gray-100 opacity-60'}`}>
                <span className="cursor-grab text-gray-400" draggable onDragStart={() => handleColumnDragStart(i)} onDragOver={handleColumnDragOver} onDrop={() => handleColumnDrop(i)}>⠿</span>
                <input type="checkbox" checked={col.visible} onChange={() => toggleColumn(col.key)} className="rounded" />
                <span className="flex-1 font-medium">{col.label}</span>
                <span className="text-xs text-gray-400">{col.type === 'dropdown' ? '▾' : col.type === 'number' ? '#' : col.type === 'date' ? '📅' : 'Aa'}</span>
                <button onClick={() => moveColumn(i, 'up')} disabled={i === 0} className="text-xs text-gray-400 hover:text-gray-700 disabled:opacity-30">▲</button>
                <button onClick={() => moveColumn(i, 'down')} disabled={i === columns.length - 1} className="text-xs text-gray-400 hover:text-gray-700 disabled:opacity-30">▼</button>
                <input type="range" min="60" max="400" value={col.width} onChange={(e) => resizeColumn(col.key, Number(e.target.value))} className="w-16 h-1" title={`Width: ${col.width}px`} />
                {col.custom && <button onClick={() => removeColumn(col.key)} className="text-xs text-red-500 hover:text-red-700">✕</button>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Spreadsheet */}
      <div ref={tableRef} className="flex-1 overflow-auto" tabIndex={0} onKeyDown={handleKeyDown}>
        <table className="border-collapse min-w-full">
          <thead className="sticky top-0 z-10">
            <tr className="bg-gray-100">
              <th className="sticky left-0 bg-gray-100 z-20 border border-gray-300 w-10 px-1">
                <input type="checkbox" checked={selectedRows.size === filteredRows.length && filteredRows.length > 0} onChange={toggleSelectAll} className="rounded" />
              </th>
              <th className="bg-gray-100 border border-gray-300 w-10 px-2 text-xs font-bold text-gray-500">#</th>
              {visibleColumns.map((col, i) => (
                <th key={col.key} className="border border-gray-300 px-2 py-2 text-xs font-bold text-gray-700 text-left whitespace-nowrap bg-gray-100 cursor-default select-none"
                  style={{ minWidth: col.width, width: col.width }}
                  draggable onDragStart={() => handleColumnDragStart(columns.indexOf(col))} onDragOver={handleColumnDragOver} onDrop={() => handleColumnDrop(columns.indexOf(col))}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.type === 'dropdown' && <span className="text-gray-400">▾</span>}
                  </div>
                </th>
              ))}
              <th className="bg-gray-100 border border-gray-300 w-20 px-2 text-xs font-bold text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row, ri) => (
              <tr key={row.id} className={`${selectedRows.has(row.id) ? 'bg-blue-50' : ri % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-yellow-50/50`}>
                <td className="sticky left-0 bg-inherit border border-gray-200 px-1 text-center z-10">
                  <input type="checkbox" checked={selectedRows.has(row.id)} onChange={() => toggleSelectRow(row.id)} className="rounded" />
                </td>
                <td className="border border-gray-200 px-2 text-xs text-gray-400 text-center">{ri + 1}</td>
                {visibleColumns.map((col, ci) => (
                  <td key={col.key} className="border border-gray-200 p-0" style={{ minWidth: col.width, width: col.width, height: 32 }}>
                    {renderCell(row, ri, col, ci)}
                  </td>
                ))}
                <td className="border border-gray-200 px-1 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button onClick={() => duplicateRow(row.id)} className="text-xs text-blue-500 hover:text-blue-700" title="Duplicate">📄</button>
                    <button onClick={() => { setRows(prev => prev.filter(r => r.id !== row.id)); triggerSave(); }} className="text-xs text-red-500 hover:text-red-700" title="Delete">✕</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredRows.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-lg mb-2">No data yet</p>
            <p className="text-sm">Click "+ Row" to add data or "📋 Paste" to import from Excel</p>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-gray-50 border-t text-xs text-gray-500">
        <span>{filteredRows.length} rows × {visibleColumns.length} columns</span>
        <span>Click to select • Double-click to edit • Arrow keys to navigate • Tab to move</span>
      </div>

      {/* Paste Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl p-6 w-[600px] max-h-[80vh]">
            <h3 className="text-lg font-bold mb-2">📋 Paste from Excel</h3>
            <p className="text-sm text-gray-500 mb-3">Copy rows from Excel and paste below (tab-separated)</p>
            <p className="text-xs text-gray-400 mb-2">Column order: {visibleColumns.map(c => c.label).join(' | ')}</p>
            <textarea value={pasteText} onChange={e => setPasteText(e.target.value)} rows={10} className="w-full border rounded p-3 text-sm font-mono mb-4" placeholder="Paste data here..." />
            <div className="flex justify-end gap-2">
              <button onClick={() => { setShowPasteModal(false); setPasteText(''); }} className="px-4 py-2 border rounded text-sm">Cancel</button>
              <button onClick={handleBulkPaste} className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-bold">Import</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ===== DOWNLOAD TEMPLATE =====
  const handleDownloadTemplate = () => {
    const cols = externalTemplateColumns && externalTemplateColumns.length > 0
      ? externalTemplateColumns
      : columns.map((c: ColumnDef) => c.label);
    const header = cols.join(',');
    const sampleRow = cols.map(() => '').join(',');
    const csvContent = [header, sampleRow].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${title.replace(/\s+/g, '_').toLowerCase()}_template.csv`);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  // ===== RENDER UPLOAD VIEWS =====
  const renderExcelView = () => (
    <div className={`p-6 ${getSourceBg(sources.find(s => s.id === 'excel')!)}`}>

      {/* ── DOWNLOAD TEMPLATE ── */}
      <div className="mb-6 bg-white rounded-2xl border-2 border-green-200 p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">📥</span>
          <div>
            <p className="font-bold text-gray-800 text-base">Download Excel Template</p>
            <p className="text-xs text-gray-500">Template with correct column headings matching the system</p>
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 mb-4 overflow-x-auto">
          <p className="text-xs text-gray-500 font-mono whitespace-nowrap">
            {(externalTemplateColumns && externalTemplateColumns.length > 0
              ? externalTemplateColumns
              : columns.map((c: ColumnDef) => c.label)
            ).join(' | ')}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDownloadTemplate(); }}
          className="w-full py-3 bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 text-white font-bold rounded-xl flex items-center justify-center gap-3 shadow-md text-sm transition-all"
        >
          📥 &nbsp; DOWNLOAD EXCEL TEMPLATE &nbsp; (.csv — opens in Excel / Google Sheets)
        </button>
      </div>

      {/* ── UPLOAD AREA ── */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragActive ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-white'}`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault(); setDragActive(false);
          const file = e.dataTransfer.files[0];
          if (file) setExcelFiles(prev => [...prev, { name: file.name, date: new Date().toLocaleDateString(), rows: Math.floor(Math.random() * 200) + 50, status: 'Imported' }]);
        }}
      >
        <div className="text-4xl mb-3">📗</div>
        <p className="font-bold text-gray-700">Drag & Drop Filled Excel File Here</p>
        <p className="text-sm text-gray-500 mt-1">.xlsx, .xls, .csv</p>
        <button
          type="button"
          onClick={() => setExcelFiles(prev => [...prev, { name: `rates_${Date.now()}.xlsx`, date: new Date().toLocaleDateString(), rows: Math.floor(Math.random() * 200) + 50, status: 'Imported' }])}
          className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700"
        >
          Browse Files
        </button>
      </div>

      {excelFiles.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold text-sm mb-3">Uploaded Files</h3>
          {excelFiles.map((f, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg border mb-2">
              <div className="flex items-center gap-3">
                <span className="text-xl">📗</span>
                <div><p className="font-medium text-sm">{f.name}</p><p className="text-xs text-gray-500">{f.date} • {f.rows} rows</p></div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">{f.status}</span>
                <button onClick={() => setExcelFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderGoogleView = () => (
    <div className={`p-6 ${getSourceBg(sources.find(s => s.id === 'google')!)}`}>
      <div className="bg-white rounded-xl border p-6">
        <h3 className="font-bold mb-4">📋 Connect Google Spreadsheet</h3>
        <div className="space-y-3">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Google Sheet URL</label><input value={gSheetUrl} onChange={e => setGSheetUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/..." className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Sheet Name / Tab</label><input value={gSheetName} onChange={e => setGSheetName(e.target.value)} placeholder="Sheet1" className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
          <button onClick={() => { if (gSheetUrl) { setGoogleSheets(prev => [...prev, { url: gSheetUrl, name: gSheetName || 'Sheet1', status: 'Connected', lastSync: 'Just now' }]); setGSheetUrl(''); setGSheetName(''); }}} className="px-6 py-2 bg-yellow-500 text-white rounded-lg text-sm font-bold hover:bg-yellow-600">Connect & Import</button>
        </div>
      </div>
      {googleSheets.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold text-sm mb-3">Connected Sheets</h3>
          {googleSheets.map((s, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg border mb-2">
              <div className="flex items-center gap-3"><span className="text-xl">📋</span><div><p className="font-medium text-sm">{s.name}</p><p className="text-xs text-gray-500">Last sync: {s.lastSync}</p></div></div>
              <div className="flex items-center gap-2"><span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">{s.status}</span><button className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded hover:bg-yellow-200">🔄 Sync</button><button onClick={() => setGoogleSheets(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600">✕</button></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderUrlView = () => (
    <div className={`p-6 ${getSourceBg(sources.find(s => s.id === 'url')!)}`}>
      <div className="bg-white rounded-xl border p-6">
        <h3 className="font-bold mb-4">🔗 Connect URL Source</h3>
        <div className="space-y-3">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Source Name</label><input value={newUrlName} onChange={e => setNewUrlName(e.target.value)} placeholder="Supplier Portal" className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">URL</label><input value={newUrl} onChange={e => setNewUrl(e.target.value)} placeholder="https://supplier.com/rates" className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Data Format</label><select value={newUrlFormat} onChange={e => setNewUrlFormat(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm"><option>JSON</option><option>XML</option><option>CSV</option><option>HTML Scrape</option></select></div>
          <button onClick={() => { if (newUrl && newUrlName) { setUrlSources(prev => [...prev, { url: newUrl, name: newUrlName, format: newUrlFormat, status: 'Connected', lastSync: 'Just now' }]); setNewUrl(''); setNewUrlName(''); }}} className="px-6 py-2 bg-purple-600 text-white rounded-lg text-sm font-bold hover:bg-purple-700">Connect URL</button>
        </div>
      </div>
      {urlSources.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold text-sm mb-3">Connected URLs</h3>
          {urlSources.map((s, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg border mb-2">
              <div className="flex items-center gap-3"><span className="text-xl">🔗</span><div><p className="font-medium text-sm">{s.name}</p><p className="text-xs text-gray-500">{s.format} • Last sync: {s.lastSync}</p></div></div>
              <div className="flex items-center gap-2"><span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">{s.status}</span><button className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded hover:bg-purple-200">🔄 Sync</button><button onClick={() => setUrlSources(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600">✕</button></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderHttpView = () => (
    <div className={`p-6 ${getSourceBg(sources.find(s => s.id === 'http')!)}`}>
      <div className="bg-white rounded-xl border p-6">
        <h3 className="font-bold mb-4">🔌 Connect HTTP / API</h3>
        <div className="space-y-3">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">API Name</label><input value={apiName} onChange={e => setApiName(e.target.value)} placeholder="Supplier API" className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Endpoint URL</label><input value={apiEndpoint} onChange={e => setApiEndpoint(e.target.value)} placeholder="https://api.supplier.com/v1/rates" className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Method</label><select value={apiMethod} onChange={e => setApiMethod(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm"><option>GET</option><option>POST</option></select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">API Key</label><input value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="Enter API key" className="w-full px-3 py-2 border rounded-lg text-sm" type="password" /></div>
          </div>
          <button onClick={() => { if (apiEndpoint && apiName) { setApiSources(prev => [...prev, { endpoint: apiEndpoint, name: apiName, method: apiMethod, apiKey: apiKey, status: 'Connected', lastSync: 'Just now' }]); setApiEndpoint(''); setApiName(''); setApiKey(''); }}} className="px-6 py-2 bg-orange-600 text-white rounded-lg text-sm font-bold hover:bg-orange-700">Connect API</button>
        </div>
      </div>
      {apiSources.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold text-sm mb-3">Connected APIs</h3>
          {apiSources.map((s, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg border mb-2">
              <div className="flex items-center gap-3"><span className="text-xl">🔌</span><div><p className="font-medium text-sm">{s.name}</p><p className="text-xs text-gray-500">{s.method} • Last sync: {s.lastSync}</p></div></div>
              <div className="flex items-center gap-2"><span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">{s.status}</span><button className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded hover:bg-orange-200">🔄 Sync</button><button onClick={() => setApiSources(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600">✕</button></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderPdfView = () => (
    <div className={`p-6 ${getSourceBg(sources.find(s => s.id === 'pdf')!)}`}>
      <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${pdfDragActive ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-white'}`}
        onDragOver={(e) => { e.preventDefault(); setPdfDragActive(true); }} onDragLeave={() => setPdfDragActive(false)} onDrop={(e) => { e.preventDefault(); setPdfDragActive(false); const file = e.dataTransfer.files[0]; if (file) setPdfFiles(prev => [...prev, { name: file.name, date: new Date().toLocaleDateString(), pages: Math.floor(Math.random() * 20) + 1, status: 'Imported' }]); }}>
        <div className="text-4xl mb-3">📄</div>
        <p className="font-bold text-gray-700">Drag & Drop PDF Rate Sheet Here</p>
        <p className="text-sm text-gray-500 mt-1">.pdf files</p>
        <button onClick={() => setPdfFiles(prev => [...prev, { name: `contract_${Date.now()}.pdf`, date: new Date().toLocaleDateString(), pages: Math.floor(Math.random() * 20) + 1, status: 'Imported' }])} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700">Browse Files</button>
      </div>
      {pdfFiles.length > 0 && (
        <div className="mt-6">
          <h3 className="font-bold text-sm mb-3">Uploaded PDFs</h3>
          {pdfFiles.map((f, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-white rounded-lg border mb-2">
              <div className="flex items-center gap-3"><span className="text-xl">📄</span><div><p className="font-medium text-sm">{f.name}</p><p className="text-xs text-gray-500">{f.date} • {f.pages} pages</p></div></div>
              <div className="flex items-center gap-2"><span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">{f.status}</span><button onClick={() => setPdfFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-red-400 hover:text-red-600">✕</button></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCustomView = (source: RateSource) => (
    <div className={`p-6 ${getSourceBg(source)}`}>
      <div className="bg-white rounded-xl border p-8 text-center">
        <div className="text-4xl mb-3">{source.icon}</div>
        <h3 className="font-bold text-lg mb-2">{source.name}</h3>
        <p className="text-sm text-gray-500">Custom source configured. Upload or connect your data.</p>
      </div>
    </div>
  );

  const renderActiveView = () => {
    const source = sources.find(s => s.id === activeSource);
    if (!source) return null;
    switch (source.type) {
      case 'system': return renderSpreadsheet();
      case 'excel': return renderExcelView();
      case 'google': return renderGoogleView();
      case 'url': return renderUrlView();
      case 'http': return renderHttpView();
      case 'pdf': return renderPdfView();
      default: return renderCustomView(source);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className={`px-6 py-4 bg-gradient-to-r ${titleColor} text-white`}>
        <h1 className="text-xl font-bold flex items-center gap-2">{titleIcon} {title}</h1>
      </div>

      {/* Source Tabs */}
      <div className="flex items-center gap-1 px-4 py-2 bg-gray-100 border-b overflow-x-auto">
        {sources.map(source => (
          <button key={source.id} onClick={() => setActiveSource(source.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-sm font-medium transition-all whitespace-nowrap relative
              ${activeSource === source.id ? `bg-white border border-b-0 border-gray-300 text-gray-800 shadow-sm -mb-px z-10` : 'text-gray-600 hover:bg-gray-200'}`}
          >
            <span>{source.icon}</span>
            <span>{source.name}</span>
            {source.rateCount > 0 && <span className="bg-blue-100 text-blue-700 text-xs px-1.5 rounded-full">{source.rateCount}</span>}
            {!['system', 'excel', 'google', 'url', 'http', 'pdf'].includes(source.id) && (
              <span onClick={(e) => { e.stopPropagation(); removeSource(source.id); }} className="ml-1 text-gray-400 hover:text-red-500 text-xs">✕</span>
            )}
          </button>
        ))}
        <button onClick={() => setShowAddSource(true)} className="flex items-center gap-1 px-3 py-2 text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-lg whitespace-nowrap">
          ＋ Add Options
        </button>
      </div>

      {/* Active View */}
      <div className="flex-1 overflow-hidden">
        {renderActiveView()}
      </div>

      {/* Add Source Modal */}
      {showAddSource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setShowAddSource(false)}>
          <div className="bg-white rounded-xl shadow-2xl p-6 w-96" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">＋ Add New Source</h3>
            <div className="space-y-3">
              <div><label className="block text-sm font-medium mb-1">Source Name</label><input value={newSourceName} onChange={e => setNewSourceName(e.target.value)} placeholder="e.g. Supplier Portal" className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select value={newSourceType} onChange={e => setNewSourceType(e.target.value as any)} className="w-full px-3 py-2 border rounded-lg text-sm">
                  <option value="excel">Excel Sheet</option><option value="google">Google Spreadsheet</option><option value="url">URL</option><option value="http">HTTP / API</option><option value="pdf">PDF</option><option value="custom">Custom</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setShowAddSource(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button>
              <button onClick={addSource} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold">Add Source</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
