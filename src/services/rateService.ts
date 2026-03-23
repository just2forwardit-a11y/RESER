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

export const rateService = {
  getRates: () => ({
    hotel: [
      { id: '1', supplier: 'Hotel Provider A', amount: 150, currency: 'AED', source: 'Excel', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Standard Room per night' },
      { id: '2', supplier: 'Hotel Portal B', amount: 135, currency: 'AED', source: 'HTTP API', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Standard Room per night' },
      { id: '3', supplier: 'Hotel Sheet C', amount: 145, currency: 'AED', source: 'PDF', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Standard Room per night' },
    ],
    airportTransfer: [
      { id: '4', supplier: 'Transfer Co A', amount: 80, currency: 'AED', source: 'Excel', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Airport Transfer per vehicle' },
      { id: '5', supplier: 'Transfer Portal B', amount: 75, currency: 'AED', source: 'HTTP API', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Airport Transfer per vehicle' },
    ],
    attractions: [
      { id: '6', supplier: 'Attractions Co A', amount: 250, currency: 'AED', source: 'Excel', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Burj Khalifa Ticket' },
      { id: '7', supplier: 'Attractions Portal B', amount: 230, currency: 'AED', source: 'HTTP API', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Burj Khalifa Ticket' },
    ],
    visa: [
      { id: '8', supplier: 'Visa Provider A', amount: 350, currency: 'AED', source: 'Excel', validFrom: '2024-01-01', validTo: '2024-12-31', description: '30 Days Tourist Visa' },
      { id: '9', supplier: 'Visa Portal B', amount: 320, currency: 'AED', source: 'HTTP API', validFrom: '2024-01-01', validTo: '2024-12-31', description: '30 Days Tourist Visa' },
    ],
    oktb: [
      { id: '10', supplier: 'OKTB Co A', amount: 800, currency: 'AED', source: 'Excel', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Full Day Tour' },
      { id: '11', supplier: 'OKTB Portal B', amount: 750, currency: 'AED', source: 'HTTP API', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Full Day Tour' },
    ],
    transfersOnly: [
      { id: '12', supplier: 'Transfer Co A', amount: 200, currency: 'AED', source: 'Excel', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Private Transfer' },
      { id: '13', supplier: 'Transfer Portal B', amount: 180, currency: 'AED', source: 'HTTP API', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Private Transfer' },
    ],
    ticketsOnly: [
      { id: '14', supplier: 'Ticket Provider A', amount: 450, currency: 'AED', source: 'Excel', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Theme Park Ticket' },
      { id: '15', supplier: 'Ticket Portal B', amount: 400, currency: 'AED', source: 'HTTP API', validFrom: '2024-01-01', validTo: '2024-12-31', description: 'Theme Park Ticket' },
    ],
  }),

  addRate: (serviceType: string, rate: any) => {
    console.log(`Adding rate for ${serviceType}:`, rate);
    return rate;
  },

  deleteRate: (id: string) => {
    console.log(`Deleting rate ${id}`);
  }
};