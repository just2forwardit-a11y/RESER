import { useState } from 'react';
import { Upload, Link, FileSpreadsheet, FileText } from 'lucide-react';

interface RateFormProps {
  serviceType: string;
}

const RateForm = ({ serviceType }: RateFormProps) => {
  const [formData, setFormData] = useState({
    supplier: '',
    amount: '',
    currency: 'AED',
    source: 'Excel',
    validFrom: '',
    validTo: '',
    description: '',
    fileUrl: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Adding rate:', { serviceType, ...formData });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Add New Rate</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Name</label>
          <input
            type="text"
            value={formData.supplier}
            onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            placeholder="Enter supplier name"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            >
              <option value="AED">AED</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Rate Source</label>
          <div className="grid grid-cols-2 gap-2">
            <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer ${formData.source === 'Excel' ? 'border-amber-500 bg-amber-50' : 'border-gray-200'}`}>
              <input
                type="radio"
                name="source"
                value="Excel"
                checked={formData.source === 'Excel'}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              />
              <FileSpreadsheet size={18} />
              <span className="text-sm font-medium">Excel</span>
            </label>
            <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer ${formData.source === 'PDF' ? 'border-amber-500 bg-amber-50' : 'border-gray-200'}`}>
              <input
                type="radio"
                name="source"
                value="PDF"
                checked={formData.source === 'PDF'}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              />
              <FileText size={18} />
              <span className="text-sm font-medium">PDF</span>
            </label>
            <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer ${formData.source === 'HTTP' ? 'border-amber-500 bg-amber-50' : 'border-gray-200'}`}>
              <input
                type="radio"
                name="source"
                value="HTTP"
                checked={formData.source === 'HTTP'}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              />
              <Link size={18} />
              <span className="text-sm font-medium">HTTP Link</span>
            </label>
            <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer ${formData.source === 'Upload' ? 'border-amber-500 bg-amber-50' : 'border-gray-200'}`}>
              <input
                type="radio"
                name="source"
                value="Upload"
                checked={formData.source === 'Upload'}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              />
              <Upload size={18} />
              <span className="text-sm font-medium">Upload</span>
            </label>
          </div>
        </div>

        {(formData.source === 'HTTP' || formData.source === 'Upload') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {formData.source === 'HTTP' ? 'API/Portal URL' : 'Select File'}
            </label>
            {formData.source === 'HTTP' ? (
              <input
                type="url"
                value={formData.fileUrl}
                onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                placeholder="https://..."
              />
            ) : (
              <input
                type="file"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Valid From</label>
            <input
              type="date"
              value={formData.validFrom}
              onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Valid To</label>
            <input
              type="date"
              value={formData.validTo}
              onChange={(e) => setFormData({ ...formData, validTo: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
            placeholder="Rate description..."
          />
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold py-3 rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all"
        >
          Add Rate
        </button>
      </form>
    </div>
  );
};

export default RateForm;