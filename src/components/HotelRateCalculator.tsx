
import React, { useState } from 'react';
import {
  runHotelRateEngine,
  HotelSearchCriteria,
  EngineOutput,
  RateResult,
} from '../services/hotelRateEngine';
import {
  Search, CheckCircle, XCircle, AlertTriangle,
  ChevronDown, ChevronUp, Star, Zap, Clock,
  Building2, ArrowRight
} from 'lucide-react';

interface Props {
  criteria: HotelSearchCriteria;
  onSelectRate?: (rate: RateResult) => void;
}

const categoryColors: Record<string, string> = {
  '2★': 'bg-gray-50 border-gray-300',
  '3★': 'bg-blue-50 border-blue-300',
  '4★': 'bg-purple-50 border-purple-300',
  '5★': 'bg-amber-50 border-amber-300',
};

const categoryBadge: Record<string, string> = {
  '2★': 'bg-gray-200 text-gray-700',
  '3★': 'bg-blue-200 text-blue-700',
  '4★': 'bg-purple-200 text-purple-700',
  '5★': 'bg-amber-200 text-amber-700',
};

const stepStatusColor: Record<string, string> = {
  success: 'bg-green-50 border-green-300',
  error: 'bg-red-50 border-red-300',
  warning: 'bg-amber-50 border-amber-300',
  info: 'bg-blue-50 border-blue-300',
};

const stepStatusIcon: Record<string, React.ReactNode> = {
  success: <CheckCircle className="w-5 h-5 text-green-600" />,
  error: <XCircle className="w-5 h-5 text-red-600" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-600" />,
  info: <Zap className="w-5 h-5 text-blue-600" />,
};

export default function HotelRateCalculator({ criteria, onSelectRate }: Props) {
  const [result, setResult] = useState<EngineOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [expandedSteps, setExpandedSteps] = useState<number[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedRate, setSelectedRate] = useState<RateResult | null>(null);

  const handleCalculate = () => {
    setLoading(true);
    setResult(null);
    setSelectedCategory('');
    setSelectedRate(null);

    setTimeout(() => {
      const output = runHotelRateEngine(criteria);
      setResult(output);
      // Auto-select best rate category
      if (output.bestRate) {
        setSelectedCategory(output.bestRate.rate.category);
        setSelectedRate(output.bestRate);
      }
      setExpandedSteps([1, 2, 3, 4]);
      setLoading(false);
    }, 800);
  };

  const toggleStep = (step: number) => {
    setExpandedSteps(prev =>
      prev.includes(step) ? prev.filter(s => s !== step) : [...prev, step]
    );
  };

  const handleSelectCategory = (cat: string, rate: RateResult) => {
    setSelectedCategory(cat);
    setSelectedRate(rate);
  };

  const handleAddToEnquiry = () => {
    if (selectedRate && onSelectRate) {
      onSelectRate(selectedRate);
    }
  };

  return (
    <div className="mt-4 border-t border-gray-200 pt-4">
      {/* Calculate Button */}
      <button
        onClick={handleCalculate}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow transition disabled:opacity-60"
      >
        {loading ? (
          <>
            <Clock className="w-5 h-5 animate-spin" />
            Running Rate Engine...
          </>
        ) : (
          <>
            <Search className="w-5 h-5" />
            Calculate Best Rates
          </>
        )}
      </button>

      {loading && (
        <div className="mt-4 space-y-2">
          {['STEP 1: Calculating Nights...', 'STEP 2: Fetching Rates from Rate Management...', 'STEP 3: Validating Each Rate...', 'STEP 4: Picking Cheapest Valid Rate...'].map((s, i) => (
            <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg animate-pulse">
              <div className="w-4 h-4 rounded-full bg-blue-300" />
              <span className="text-sm text-gray-500">{s}</span>
            </div>
          ))}
        </div>
      )}

      {result && (
        <div className="mt-4 space-y-4">

          {/* ── ENGINE STEPS ── */}
          <div className="space-y-2">
            {result.steps.map(step => (
              <div
                key={step.step}
                className={`border rounded-xl overflow-hidden ${stepStatusColor[step.status]}`}
              >
                <button
                  onClick={() => toggleStep(step.step)}
                  className="w-full flex items-center justify-between p-3"
                >
                  <div className="flex items-center gap-3">
                    {stepStatusIcon[step.status]}
                    <span className="font-bold text-sm text-gray-800">
                      STEP {step.step}: {step.title}
                    </span>
                    {step.data && step.step === 1 && (
                      <span className="bg-white text-blue-700 text-xs font-bold px-2 py-0.5 rounded-full border border-blue-300">
                        {step.data.nights} nights
                      </span>
                    )}
                    {step.data && step.step === 3 && (
                      <span className="flex gap-1">
                        <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
                          {step.data.valid} valid
                        </span>
                        <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
                          {step.data.invalid} invalid
                        </span>
                      </span>
                    )}
                  </div>
                  {expandedSteps.includes(step.step)
                    ? <ChevronUp className="w-4 h-4 text-gray-500" />
                    : <ChevronDown className="w-4 h-4 text-gray-500" />
                  }
                </button>

                {expandedSteps.includes(step.step) && (
                  <div className="px-4 pb-3 border-t border-gray-200 bg-white">
                    <div className="mt-2 space-y-0.5 font-mono text-xs text-gray-700">
                      {step.details.map((line, i) => (
                        <div
                          key={i}
                          className={
                            line.startsWith('✔')
                              ? 'text-green-700'
                              : line.startsWith('✗')
                              ? 'text-red-600'
                              : line.startsWith('⚠')
                              ? 'text-amber-600'
                              : line.startsWith('⭐')
                              ? 'text-amber-700 font-bold'
                              : line.startsWith('━')
                              ? 'text-gray-300'
                              : 'text-gray-600'
                          }
                        >
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* ── ERROR MESSAGE ── */}
          {result.error && (
            <div className="p-4 bg-red-50 border border-red-300 rounded-xl text-red-700 text-sm font-medium">
              ✗ {result.error}
            </div>
          )}

          {/* ── RATE OPTIONS BY CATEGORY ── */}
          {Object.keys(result.ratesByCategory).some(cat => result.ratesByCategory[cat]) && (
            <div>
              <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" />
                Select Hotel Category — Cheapest Valid Rate per Category
              </h4>

              <div className="grid grid-cols-2 gap-3">
                {(['2★', '3★', '4★', '5★'] as const).map(cat => {
                  const catRate = result.ratesByCategory[cat];
                  const isSelected = selectedCategory === cat;
                  const isBest = result.bestRate?.rate.category === cat;

                  if (!catRate) {
                    return (
                      <div
                        key={cat}
                        className="p-3 bg-gray-50 border border-dashed border-gray-200 rounded-xl opacity-50"
                      >
                        <div className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full mb-2 ${categoryBadge[cat]}`}>
                          {cat}
                        </div>
                        <p className="text-xs text-gray-400">No valid rates available</p>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={cat}
                      onClick={() => handleSelectCategory(cat, catRate)}
                      className={`relative p-3 rounded-xl border-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50 shadow-md'
                          : `${categoryColors[cat]} hover:shadow-md`
                      }`}
                    >
                      {isBest && (
                        <div className="absolute -top-2 -right-2 bg-amber-400 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          ⭐ BEST
                        </div>
                      )}
                      {isSelected && (
                        <div className="absolute top-2 right-2">
                          <CheckCircle className="w-4 h-4 text-blue-600" />
                        </div>
                      )}

                      <div className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full mb-2 ${categoryBadge[cat]}`}>
                        {cat}
                        {catRate.isPreferred && (
                          <span className="ml-1 text-green-600">✓ Preferred</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 mb-1">
                        <Building2 className="w-3 h-3 text-gray-500" />
                        <span className="text-xs font-semibold text-gray-800 truncate">
                          {catRate.rate.hotelName}
                        </span>
                      </div>

                      <div className="text-xs text-gray-500 mb-2">
                        {catRate.rate.area} • {catRate.rate.mealPlan} • {catRate.rate.roomType}
                      </div>

                      <div className="text-xs text-gray-500">
                        {catRate.nightlyRate} AED/night × {catRate.nights} nights
                      </div>

                      <div className="mt-1 font-bold text-lg text-gray-900">
                        {catRate.grandTotal.toLocaleString()} <span className="text-xs font-normal text-gray-500">AED</span>
                      </div>

                      <div className="text-xs text-gray-400 mt-1">
                        Source: {catRate.rate.source}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── SELECTED RATE BREAKDOWN ── */}
          {selectedRate && (
            <div className="border border-blue-200 rounded-xl overflow-hidden">
              <div className="bg-blue-600 px-4 py-2 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-white" />
                <span className="text-white font-bold text-sm">Selected Rate Breakdown</span>
              </div>

              <div className="p-4 bg-white space-y-2">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-500">Hotel</div>
                  <div className="font-semibold text-gray-800">{selectedRate.rate.hotelName}</div>

                  <div className="text-gray-500">Category</div>
                  <div className="font-semibold">{selectedRate.rate.category}</div>

                  <div className="text-gray-500">Area</div>
                  <div className="font-semibold">{selectedRate.rate.area}</div>

                  <div className="text-gray-500">Room Type</div>
                  <div className="font-semibold">{selectedRate.rate.roomType}</div>

                  <div className="text-gray-500">Meal Plan</div>
                  <div className="font-semibold">{selectedRate.rate.mealPlan}</div>

                  <div className="text-gray-500">Valid Period</div>
                  <div className="font-semibold text-green-700">
                    {selectedRate.rate.validFrom} → {selectedRate.rate.validTo}
                  </div>

                  <div className="text-gray-500">Source</div>
                  <div className="font-semibold">{selectedRate.rate.source}</div>

                  <div className="text-gray-500">Priority</div>
                  <div className={`font-semibold ${selectedRate.isPreferred ? 'text-green-600' : 'text-gray-700'}`}>
                    {selectedRate.rate.priority}
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-3 mt-3">
                  <div className="text-xs font-bold text-gray-600 mb-2 uppercase tracking-wide">Price Calculation</div>
                  {selectedRate.breakdown.map((line, i) => (
                    <div key={i} className="flex justify-between text-sm py-0.5">
                      <span className="text-gray-600">{line.split('=')[0]}</span>
                      <span className="font-semibold text-gray-800">{line.split('=')[1]?.trim()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-base font-bold text-blue-700 border-t border-blue-100 pt-2 mt-2">
                    <span>TOTAL</span>
                    <span>{selectedRate.grandTotal.toLocaleString()} AED</span>
                  </div>
                </div>

                {/* Validation warnings */}
                {selectedRate.validation.warnings.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 mt-2">
                    {selectedRate.validation.warnings.map((w, i) => (
                      <div key={i} className="text-xs text-amber-700">{w}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── ALL VALID RATES COMPARISON ── */}
          {result.validRates.length > 0 && (
            <div>
              <h4 className="font-bold text-gray-800 mb-2 text-sm flex items-center gap-2">
                <ArrowRight className="w-4 h-4" />
                All Valid Rates Comparison ({result.validRates.length})
              </h4>
              <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="min-w-full text-xs">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-gray-600">Hotel</th>
                      <th className="px-3 py-2 text-left text-gray-600">Cat</th>
                      <th className="px-3 py-2 text-left text-gray-600">Room</th>
                      <th className="px-3 py-2 text-left text-gray-600">Meal</th>
                      <th className="px-3 py-2 text-right text-gray-600">Rate/Night</th>
                      <th className="px-3 py-2 text-right text-gray-600">Total</th>
                      <th className="px-3 py-2 text-left text-gray-600">Source</th>
                      <th className="px-3 py-2 text-left text-gray-600">Valid</th>
                      <th className="px-3 py-2 text-center text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {result.validRates.map((r, i) => (
                      <tr
                        key={i}
                        onClick={() => handleSelectCategory(r.rate.category, r)}
                        className={`cursor-pointer transition ${
                          selectedRate?.rate.id === r.rate.id
                            ? 'bg-blue-50'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <td className="px-3 py-2 font-medium text-gray-800">{r.rate.hotelName}</td>
                        <td className="px-3 py-2">
                          <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${categoryBadge[r.rate.category]}`}>
                            {r.rate.category}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-gray-600">{r.rate.roomType}</td>
                        <td className="px-3 py-2 text-gray-600">{r.rate.mealPlan}</td>
                        <td className="px-3 py-2 text-right font-semibold">{r.nightlyRate}</td>
                        <td className="px-3 py-2 text-right font-bold text-blue-700">{r.grandTotal.toLocaleString()}</td>
                        <td className="px-3 py-2 text-gray-500">{r.rate.source}</td>
                        <td className="px-3 py-2 text-gray-500">
                          {r.rate.validFrom.slice(0,7)} → {r.rate.validTo.slice(0,7)}
                        </td>
                        <td className="px-3 py-2 text-center">
                          {r.isCheapest && r.isPreferred
                            ? <span className="bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full text-xs font-bold">⭐ BEST + PREFERRED</span>
                            : r.isCheapest
                            ? <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full text-xs font-bold">⭐ CHEAPEST</span>
                            : r.isPreferred
                            ? <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full text-xs font-bold">✓ PREFERRED</span>
                            : <span className="text-gray-400">—</span>
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── INVALID RATES ── */}
          {result.invalidRates.length > 0 && (
            <div>
              <h4 className="font-bold text-red-700 mb-2 text-sm flex items-center gap-2">
                <XCircle className="w-4 h-4" />
                Rejected Rates ({result.invalidRates.length}) — Failed Validation
              </h4>
              <div className="space-y-1">
                {result.invalidRates.map((ir, i) => (
                  <div key={i} className="bg-red-50 border border-red-200 rounded-lg p-2">
                    <div className="font-semibold text-red-800 text-xs">
                      ✗ {ir.rate.hotelName} ({ir.rate.category}) — {ir.rate.source}
                    </div>
                    {ir.reasons.map((r, j) => (
                      <div key={j} className="text-xs text-red-600 ml-2">{r}</div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── ADD TO ENQUIRY BUTTON ── */}
          {selectedRate && onSelectRate && (
            <button
              onClick={handleAddToEnquiry}
              className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 text-base transition"
            >
              <CheckCircle className="w-5 h-5" />
              ✅ ADD TO ENQUIRY — {selectedRate.rate.hotelName} ({selectedRate.rate.category}) — {selectedRate.grandTotal.toLocaleString()} AED
            </button>
          )}
        </div>
      )}
    </div>
  );
}
