
// ============================================================
// HOTEL RATE ENGINE — STEP BY STEP
// ============================================================

export interface HotelRateRecord {
  id: string;
  hotelName: string;
  city: string;
  area: string;
  category: '2★' | '3★' | '4★' | '5★';
  roomType: string;
  mealPlan: string;
  single: number;
  double: number;
  triple: number;
  childWithBed: number;
  childWithoutBed: number;
  extraBed: number;
  maxPax: number;
  validFrom: string; // YYYY-MM-DD
  validTo: string;   // YYYY-MM-DD
  source: string;
  priority: 'Normal' | 'Preferred' | 'Backup' | 'Promo';
}

export interface HotelSearchCriteria {
  city: string;
  area?: string;
  preferredHotel?: string;
  category?: string;
  roomType?: string;
  mealPlan?: string;
  checkIn?: string;   // YYYY-MM-DD
  checkOut?: string;  // YYYY-MM-DD
  nights: number;
  adults: number;
  children: number;
  infants: number;
  rooms: number;
}

export interface ValidationResult {
  valid: boolean;
  reasons: string[];
  warnings: string[];
}

export interface RateResult {
  rate: HotelRateRecord;
  validation: ValidationResult;
  nightlyRate: number;
  totalRoomCost: number;
  childCost: number;
  extraBedCost: number;
  grandTotal: number;
  nights: number;
  breakdown: string[];
  isPreferred: boolean;
  isCheapest: boolean;
}

export interface EngineStepResult {
  step: number;
  title: string;
  status: 'success' | 'warning' | 'error' | 'info';
  details: string[];
  data?: any;
}

export interface EngineOutput {
  steps: EngineStepResult[];
  allRates: HotelRateRecord[];
  validRates: RateResult[];
  invalidRates: { rate: HotelRateRecord; reasons: string[] }[];
  bestRate: RateResult | null;
  ratesByCategory: {
    [cat: string]: RateResult | null;
  };
  nights: number;
  criteria: HotelSearchCriteria;
  error?: string;
}

// ============================================================
// MOCK RATE DATA (from Rate Management localStorage)
// ============================================================
const getMockRates = (): HotelRateRecord[] => {
  // Try loading from localStorage first (Rate Management)
  try {
    const stored = localStorage.getItem('hotelRates');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}

  // Fallback mock data
  return [
    {
      id: '1', hotelName: 'Citymax Hotel Bur Dubai', city: 'Dubai', area: 'Bur Dubai',
      category: '3★', roomType: 'Standard', mealPlan: 'BB',
      single: 220, double: 260, triple: 320,
      childWithBed: 100, childWithoutBed: 0, extraBed: 80,
      maxPax: 3, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Contract', priority: 'Preferred',
    },
    {
      id: '2', hotelName: 'Rove Marina', city: 'Dubai', area: 'Marina',
      category: '3★', roomType: 'Standard', mealPlan: 'BB',
      single: 280, double: 320, triple: 400,
      childWithBed: 120, childWithoutBed: 0, extraBed: 100,
      maxPax: 3, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Supplier', priority: 'Normal',
    },
    {
      id: '3', hotelName: 'Rove Marina', city: 'Dubai', area: 'Marina',
      category: '3★', roomType: 'Deluxe', mealPlan: 'BB',
      single: 310, double: 360, triple: 440,
      childWithBed: 130, childWithoutBed: 0, extraBed: 110,
      maxPax: 3, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Excel', priority: 'Normal',
    },
    {
      id: '4', hotelName: 'Crowne Plaza Dubai', city: 'Dubai', area: 'Sheikh Zayed Road',
      category: '4★', roomType: 'Standard', mealPlan: 'BB',
      single: 380, double: 420, triple: 520,
      childWithBed: 150, childWithoutBed: 80, extraBed: 130,
      maxPax: 3, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Contract', priority: 'Preferred',
    },
    {
      id: '5', hotelName: 'Radisson Blu', city: 'Dubai', area: 'Deira',
      category: '4★', roomType: 'Standard', mealPlan: 'BB',
      single: 350, double: 390, triple: 480,
      childWithBed: 140, childWithoutBed: 70, extraBed: 120,
      maxPax: 4, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Supplier', priority: 'Normal',
    },
    {
      id: '6', hotelName: 'Radisson Blu', city: 'Dubai', area: 'Deira',
      category: '4★', roomType: 'Standard', mealPlan: 'HB',
      single: 420, double: 460, triple: 560,
      childWithBed: 180, childWithoutBed: 90, extraBed: 150,
      maxPax: 4, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Google Sheet', priority: 'Normal',
    },
    {
      id: '7', hotelName: 'Atlantis The Palm', city: 'Dubai', area: 'Palm Jumeirah',
      category: '5★', roomType: 'Standard', mealPlan: 'BB',
      single: 850, double: 950, triple: 1200,
      childWithBed: 350, childWithoutBed: 200, extraBed: 300,
      maxPax: 4, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Contract', priority: 'Preferred',
    },
    {
      id: '8', hotelName: 'Jumeirah Beach Hotel', city: 'Dubai', area: 'JBR',
      category: '5★', roomType: 'Deluxe', mealPlan: 'HB',
      single: 1100, double: 1250, triple: 1600,
      childWithBed: 420, childWithoutBed: 250, extraBed: 380,
      maxPax: 3, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Direct', priority: 'Normal',
    },
    {
      id: '9', hotelName: 'Emirates Palace', city: 'Abu Dhabi', area: 'Corniche',
      category: '5★', roomType: 'Standard', mealPlan: 'BB',
      single: 1200, double: 1400, triple: 1800,
      childWithBed: 500, childWithoutBed: 300, extraBed: 450,
      maxPax: 4, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Contract', priority: 'Preferred',
    },
    {
      id: '10', hotelName: 'Crowne Plaza Abu Dhabi', city: 'Abu Dhabi', area: 'Downtown',
      category: '4★', roomType: 'Standard', mealPlan: 'BB',
      single: 420, double: 480, triple: 580,
      childWithBed: 160, childWithoutBed: 80, extraBed: 140,
      maxPax: 3, validFrom: '2025-01-01', validTo: '2025-12-31',
      source: 'Supplier', priority: 'Normal',
    },
    // Expired rate - for testing validation
    {
      id: '11', hotelName: 'Test Hotel Expired', city: 'Dubai', area: 'Downtown',
      category: '3★', roomType: 'Standard', mealPlan: 'BB',
      single: 150, double: 180, triple: 220,
      childWithBed: 80, childWithoutBed: 0, extraBed: 60,
      maxPax: 3, validFrom: '2024-01-01', validTo: '2024-12-31',
      source: 'Excel', priority: 'Normal',
    },
  ];
};

// ============================================================
// STEP 1: CALCULATE NIGHTS
// ============================================================
const step1_calculateNights = (
  criteria: HotelSearchCriteria
): { nights: number; step: EngineStepResult } => {
  let nights = criteria.nights;
  const details: string[] = [];

  if (criteria.checkIn && criteria.checkOut) {
    const checkIn = new Date(criteria.checkIn);
    const checkOut = new Date(criteria.checkOut);
    const diff = Math.round(
      (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diff > 0) {
      nights = diff;
      details.push(`✔ Check-in:  ${criteria.checkIn}`);
      details.push(`✔ Check-out: ${criteria.checkOut}`);
      details.push(`✔ Nights = ${criteria.checkOut} − ${criteria.checkIn} = ${nights} nights`);
    } else {
      details.push(`⚠ Invalid dates — using manual nights: ${nights}`);
    }
  } else {
    details.push(`✔ Using manually entered nights: ${nights}`);
    if (criteria.checkIn) details.push(`✔ Check-in: ${criteria.checkIn}`);
    if (criteria.checkOut) details.push(`✔ Check-out: ${criteria.checkOut}`);
  }

  return {
    nights,
    step: {
      step: 1,
      title: 'CALCULATE NIGHTS',
      status: nights > 0 ? 'success' : 'error',
      details,
      data: { nights },
    },
  };
};

// ============================================================
// STEP 2: FETCH RATES FROM HOTEL RATE MANAGEMENT
// ============================================================
const step2_fetchRates = (
  criteria: HotelSearchCriteria
): { allRates: HotelRateRecord[]; step: EngineStepResult } => {
  const allRates = getMockRates();
  const details: string[] = [];

  details.push(`✔ Total rates in system: ${allRates.length}`);
  details.push(`✔ Fetching rates for:`);
  details.push(`   → City: ${criteria.city}`);
  if (criteria.area) details.push(`   → Area: ${criteria.area}`);
  if (criteria.preferredHotel) details.push(`   → Hotel / Area Pref: ${criteria.preferredHotel}`);
  if (criteria.category) details.push(`   → Category: ${criteria.category}`);
  if (criteria.roomType) details.push(`   → Room Type: ${criteria.roomType}`);
  if (criteria.mealPlan) details.push(`   → Meal Plan: ${criteria.mealPlan}`);
  if (criteria.checkIn) details.push(`   → Check-in: ${criteria.checkIn}`);
  if (criteria.checkOut) details.push(`   → Check-out: ${criteria.checkOut}`);
  details.push(`   → Pax: ${criteria.adults}A / ${criteria.children}C / ${criteria.infants}I`);
  details.push(`   → Rooms: ${criteria.rooms}`);

  // Pre-filter by city
  const cityRates = allRates.filter(
    r => r.city.toLowerCase() === criteria.city.toLowerCase()
  );
  details.push(`✔ Rates matching city "${criteria.city}": ${cityRates.length}`);

  return {
    allRates: cityRates,
    step: {
      step: 2,
      title: 'FETCH RATES FROM HOTEL RATE MANAGEMENT',
      status: cityRates.length > 0 ? 'success' : 'warning',
      details,
      data: { total: allRates.length, cityMatched: cityRates.length },
    },
  };
};

// ============================================================
// STEP 3: VALIDATE EACH RATE
// ============================================================
const step3_validateRate = (
  rate: HotelRateRecord,
  criteria: HotelSearchCriteria,
  nights: number
): ValidationResult => {
  const reasons: string[] = [];
  const warnings: string[] = [];

  // ✔ DATE VALIDITY — VERY IMPORTANT
  if (criteria.checkIn && criteria.checkOut) {
    const checkIn = new Date(criteria.checkIn);
    const checkOut = new Date(criteria.checkOut);
    const validFrom = new Date(rate.validFrom);
    const validTo = new Date(rate.validTo);

    if (checkIn < validFrom) {
      reasons.push(`✗ Check-in (${criteria.checkIn}) is BEFORE rate valid from (${rate.validFrom})`);
    }
    if (checkOut > validTo) {
      reasons.push(`✗ Check-out (${criteria.checkOut}) is AFTER rate valid to (${rate.validTo})`);
    }
    if (checkIn >= validFrom && checkOut <= validTo) {
      // valid
    }
  } else {
    // No dates — check today's date
    const today = new Date();
    const validFrom = new Date(rate.validFrom);
    const validTo = new Date(rate.validTo);
    if (today < validFrom || today > validTo) {
      reasons.push(`✗ Rate expired or not yet valid (${rate.validFrom} → ${rate.validTo})`);
    }
  }

  // ✔ CATEGORY MATCH
  if (criteria.category && criteria.category !== '') {
    if (rate.category !== criteria.category) {
      reasons.push(`✗ Category mismatch: wanted ${criteria.category}, got ${rate.category}`);
    }
  }

  // ✔ ROOM TYPE MATCH
  if (criteria.roomType && criteria.roomType !== '' && criteria.roomType !== 'Any') {
    if (rate.roomType.toLowerCase() !== criteria.roomType.toLowerCase()) {
      reasons.push(`✗ Room type mismatch: wanted ${criteria.roomType}, got ${rate.roomType}`);
    }
  }

  // ✔ MEAL PLAN MATCH
  if (criteria.mealPlan && criteria.mealPlan !== '') {
    if (rate.mealPlan.toLowerCase() !== criteria.mealPlan.toLowerCase()) {
      reasons.push(`✗ Meal plan mismatch: wanted ${criteria.mealPlan}, got ${rate.mealPlan}`);
    }
  }

  // ✔ OCCUPANCY CAPABILITY
  const totalPax = criteria.adults + criteria.children;
  const maxCapacity = rate.maxPax * criteria.rooms;
  if (totalPax > maxCapacity) {
    reasons.push(
      `✗ Occupancy exceeded: ${totalPax} pax > max ${rate.maxPax} per room × ${criteria.rooms} rooms = ${maxCapacity}`
    );
  }

  // WARNINGS (non-blocking)
  if (criteria.area && rate.area.toLowerCase() !== criteria.area.toLowerCase()) {
    warnings.push(`⚠ Area preference "${criteria.area}" — rate is in "${rate.area}"`);
  }

  if (criteria.preferredHotel) {
    const pref = criteria.preferredHotel.toLowerCase();
    const hotelMatch =
      rate.hotelName.toLowerCase().includes(pref) ||
      rate.area.toLowerCase().includes(pref);
    if (!hotelMatch) {
      warnings.push(`⚠ Preferred hotel/area "${criteria.preferredHotel}" — rate is for "${rate.hotelName}"`);
    }
  }

  if (nights <= 0) {
    reasons.push(`✗ Nights must be > 0`);
  }

  return {
    valid: reasons.length === 0,
    reasons,
    warnings,
  };
};

// ============================================================
// STEP 4: CALCULATE TOTAL COST
// ============================================================
const calculateTotal = (
  rate: HotelRateRecord,
  criteria: HotelSearchCriteria,
  nights: number
): Omit<RateResult, 'validation' | 'isPreferred' | 'isCheapest'> => {
  const { adults, children, rooms } = criteria;

  // Determine nightly room rate based on occupancy
  let nightlyRate = rate.double; // default
  if (adults === 1) nightlyRate = rate.single;
  else if (adults === 1 && children >= 1) nightlyRate = rate.single;
  else if (adults === 2) nightlyRate = rate.double;
  else if (adults >= 3) nightlyRate = rate.triple;

  const totalRoomCost = nightlyRate * rooms * nights;

  // Child cost
  let childCost = 0;
  for (let i = 0; i < children; i++) {
    // Use childWithBed as default child cost per night
    childCost += rate.childWithBed * nights;
  }

  // Extra bed cost (if adults > 2 per room)
  let extraBedCost = 0;
  const extraAdults = Math.max(0, adults - 2 * rooms);
  extraBedCost = extraAdults * rate.extraBed * nights;

  const grandTotal = totalRoomCost + childCost + extraBedCost;

  const breakdown = [
    `Room: ${nightlyRate} AED/night × ${rooms} room(s) × ${nights} nights = ${totalRoomCost} AED`,
    ...(children > 0
      ? [`Child (with bed): ${rate.childWithBed} AED/night × ${children} × ${nights} nights = ${childCost} AED`]
      : []),
    ...(extraBedCost > 0
      ? [`Extra Bed: ${rate.extraBed} AED/night × ${extraAdults} × ${nights} nights = ${extraBedCost} AED`]
      : []),
  ];

  return {
    rate,
    nightlyRate,
    totalRoomCost,
    childCost,
    extraBedCost,
    grandTotal,
    nights,
    breakdown,
  };
};

// ============================================================
// MAIN ENGINE — RUN ALL STEPS
// ============================================================
export const runHotelRateEngine = (
  criteria: HotelSearchCriteria
): EngineOutput => {
  const steps: EngineStepResult[] = [];

  // ── STEP 1: CALCULATE NIGHTS ──
  const { nights, step: s1 } = step1_calculateNights(criteria);
  steps.push(s1);

  // ── STEP 2: FETCH RATES ──
  const { allRates, step: s2 } = step2_fetchRates(criteria);
  steps.push(s2);

  if (allRates.length === 0) {
    steps.push({
      step: 3,
      title: 'VALIDATION',
      status: 'error',
      details: [`✗ No rates found for city: ${criteria.city}`, `✗ Please add rates in Rate Management → Hotel`],
    });
    return {
      steps,
      allRates: [],
      validRates: [],
      invalidRates: [],
      bestRate: null,
      ratesByCategory: {},
      nights,
      criteria,
      error: `No rates found for ${criteria.city}`,
    };
  }

  // ── STEP 3: VALIDATE EACH RATE ──
  const validRates: RateResult[] = [];
  const invalidRates: { rate: HotelRateRecord; reasons: string[] }[] = [];
  const s3Details: string[] = [
    `⚠ DO NOT pick cheapest blindly`,
    `⚠ Pick cheapest ONLY among VALID options`,
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
  ];

  allRates.forEach(rate => {
    const validation = step3_validateRate(rate, criteria, nights);
    if (validation.valid) {
      const calc = calculateTotal(rate, criteria, nights);
      validRates.push({
        ...calc,
        validation,
        isPreferred: rate.priority === 'Preferred',
        isCheapest: false,
      });
      s3Details.push(`✔ VALID:   ${rate.hotelName} (${rate.category}) — ${rate.source} — ${calc.grandTotal} AED`);
      if (validation.warnings.length > 0) {
        validation.warnings.forEach(w => s3Details.push(`   ${w}`));
      }
    } else {
      invalidRates.push({ rate, reasons: validation.reasons });
      s3Details.push(`✗ INVALID: ${rate.hotelName} (${rate.category}) — ${rate.source}`);
      validation.reasons.forEach(r => s3Details.push(`   ${r}`));
    }
  });

  s3Details.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  s3Details.push(`✔ Valid rates:   ${validRates.length}`);
  s3Details.push(`✗ Invalid rates: ${invalidRates.length}`);

  steps.push({
    step: 3,
    title: 'VALIDATE EACH RATE',
    status: validRates.length > 0 ? 'success' : 'error',
    details: s3Details,
    data: { valid: validRates.length, invalid: invalidRates.length },
  });

  if (validRates.length === 0) {
    return {
      steps,
      allRates,
      validRates: [],
      invalidRates,
      bestRate: null,
      ratesByCategory: {},
      nights,
      criteria,
      error: 'No valid rates found matching all criteria',
    };
  }

  // ── STEP 4: PICK CHEAPEST VALID RATE ──
  // Preferred suppliers first, then cheapest
  const sortedRates = [...validRates].sort((a, b) => {
    if (a.isPreferred && !b.isPreferred) return -1;
    if (!a.isPreferred && b.isPreferred) return 1;
    return a.grandTotal - b.grandTotal;
  });

  const bestRate = sortedRates[0];
  bestRate.isCheapest = true;

  // Group by category
  const categories = ['2★', '3★', '4★', '5★'];
  const ratesByCategory: { [cat: string]: RateResult | null } = {};

  categories.forEach(cat => {
    const catRates = validRates
      .filter(r => r.rate.category === cat)
      .sort((a, b) => {
        if (a.isPreferred && !b.isPreferred) return -1;
        if (!a.isPreferred && b.isPreferred) return 1;
        return a.grandTotal - b.grandTotal;
      });
    ratesByCategory[cat] = catRates.length > 0 ? catRates[0] : null;
  });

  const s4Details = [
    `✔ Sorting: Preferred Suppliers → then Cheapest`,
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
  ];

  sortedRates.forEach((r, i) => {
    const tag = i === 0 ? '⭐ BEST' : `   #${i + 1}`;
    s4Details.push(
      `${tag}  ${r.rate.hotelName} (${r.rate.category}) — ${r.grandTotal} AED — ${r.rate.source}${r.isPreferred ? ' [Preferred]' : ''}`
    );
  });

  s4Details.push(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  s4Details.push(`⭐ CHEAPEST VALID RATE:`);
  s4Details.push(`   Hotel:    ${bestRate.rate.hotelName}`);
  s4Details.push(`   Category: ${bestRate.rate.category}`);
  s4Details.push(`   Rate:     ${bestRate.nightlyRate} AED/night`);
  s4Details.push(`   Total:    ${bestRate.grandTotal} AED (${nights} nights)`);

  steps.push({
    step: 4,
    title: 'PICK CHEAPEST VALID RATE',
    status: 'success',
    details: s4Details,
    data: { bestRate },
  });

  return {
    steps,
    allRates,
    validRates: sortedRates,
    invalidRates,
    bestRate,
    ratesByCategory,
    nights,
    criteria,
  };
};
