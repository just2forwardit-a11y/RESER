// Sample data for services
export const sampleRates = {
  hotel: [
    {
      id: '1',
      sourceType: 'Excel',
      rate: 350,
      td: 15,
      surcharge: 10,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    },
    {
      id: '2',
      sourceType: 'Supplier',
      rate: 330,
      td: 12,
      surcharge: 8,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: true
    },
    {
      id: '3',
      sourceType: 'Portal Link',
      rate: 370,
      td: 18,
      surcharge: 12,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    },
    {
      id: '4',
      sourceType: 'API',
      rate: 340,
      td: 14,
      surcharge: 9,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    },
    {
      id: '5',
      sourceType: 'Google Sheet',
      rate: 345,
      td: 13,
      surcharge: 8,
      roomType: 'Standard',
      mealPlan: 'BB',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    }
  ],
  airportTransfer: [
    {
      id: '1',
      sourceType: 'Excel',
      rate: 80,
      td: 5,
      surcharge: 5,
      vehicleType: 'Sedan',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: true
    },
    {
      id: '2',
      sourceType: 'API',
      rate: 90,
      td: 6,
      surcharge: 7,
      vehicleType: 'Sedan',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    }
  ],
  attractions: [
    {
      id: '1',
      sourceType: 'Excel',
      rate: 250,
      td: 10,
      surcharge: 5,
      attraction: 'Burj Khalifa',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: false
    },
    {
      id: '2',
      sourceType: 'Portal Link',
      rate: 230,
      td: 8,
      surcharge: 5,
      attraction: 'Burj Khalifa',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: true
    }
  ],
  visa: [
    {
      id: '1',
      sourceType: 'Excel',
      rate: 350,
      td: 20,
      surcharge: 10,
      visaType: '30 Days',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: true
    }
  ],
  oktb: [
    {
      id: '1',
      sourceType: 'Excel',
      rate: 1800,
      td: 50,
      surcharge: 30,
      package: '2 Nights Desert',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: true
    }
  ],
  transfers: [
    {
      id: '1',
      sourceType: 'Excel',
      rate: 150,
      td: 8,
      surcharge: 5,
      route: 'Dubai - Abu Dhabi',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: true
    }
  ],
  tickets: [
    {
      id: '1',
      sourceType: 'Excel',
      rate: 450,
      td: 15,
      surcharge: 5,
      ticket: 'Yas Island',
      validFrom: '2024-01-01',
      validTo: '2024-12-31',
      isBestPrice: true
    }
  ]
};

export const sampleHotels = [
  'Atlantis The Palm',
  'Burj Al Arab',
  'Jumeirah Beach Hotel',
  'Address Downtown',
  'Atlantis The Royal',
  'Armani Hotel Dubai',
  'Madinat Jumeirah',
  'JW Marriott Marquis'
];

export const childPolicy = {
  freeAge: 5,
  extraBedCharge: 120,
  withBedSharing: 100,
  withoutBedSharing: 200
};

export const serviceTypes = [
  { id: 'hotel', name: 'HOTEL', icon: '🏨' },
  { id: 'airportTransfer', name: 'AIRPORT TRANSFER', icon: '✈️' },
  { id: 'attractions', name: 'ATTRACTIONS', icon: '🎢' },
  { id: 'visa', name: 'VISA', icon: '🛂' },
  { id: 'oktb', name: 'OKTB', icon: '🏝️' },
  { id: 'transfers', name: 'TRANSFERS - ONLY', icon: '🚗' },
  { id: 'tickets', name: 'TICKETS - ONLY', icon: '🎫' }
];

export function findBestRates(serviceKey: keyof typeof sampleRates) {
  const rates = sampleRates[serviceKey];
  if (!rates || rates.length === 0) return null;
  return rates.reduce((best, current) => 
    current.rate < best.rate ? current : best
  );
}