import { Trash2, Edit } from 'lucide-react';

interface Rate {
  id: string;
  supplier: string;
  amount: number;
  currency: string;
  source: string;
  validFrom: string;
  validTo: string;
  description: string;
}

interface RateListProps {
  serviceType: string;
  rates: Rate[];
}

const RateList = ({ serviceType, rates }: RateListProps) => {
  const sortedRates = [...rates].sort((a, b) => a.amount - b.amount);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-xl font-bold text-gray-800 mb-4">Rates - {serviceType}</h3>
      
      <div className="space-y-3">
        {sortedRates.map((rate, index) => (
          <div key={rate.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
            {index === 0 && (
              <div className="flex items-center gap-2 text-amber-600 font-bold text-sm mb-2">
                ⭐ Best Price
              </div>
            )}
            
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-gray-800">{rate.supplier}</h4>
                <p className="text-sm text-gray-600">{rate.description}</p>
                <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                  <span className="px-2 py-1 bg-gray-100 rounded">{rate.source}</span>
                  <span>Valid: {rate.validFrom} to {rate.validTo}</span>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-amber-600">
                  {rate.currency} {rate.amount}
                </div>
                <div className="flex gap-2 mt-2">
                  <button className="p-1 hover:bg-gray-100 rounded" title="Edit">
                    <Edit size={16} className="text-gray-600" />
                  </button>
                  <button className="p-1 hover:bg-red-50 rounded" title="Delete">
                    <Trash2 size={16} className="text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {rates.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No rates added yet
          </div>
        )}
      </div>
    </div>
  );
};

export default RateList;