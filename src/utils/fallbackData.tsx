// Fallback data service for when backend is unavailable
export const fallbackStations = [
  { id: 1, name: 'Delhi Central', state: 'Delhi', status: 'safe', level: 15.2, lat: 28.6139, lng: 77.2090, lastUpdated: new Date().toISOString(), trend: 'stable', capacity: 25, rechargeRate: 2.1 },
  { id: 2, name: 'Mumbai West', state: 'Maharashtra', status: 'moderate', level: 8.7, lat: 19.0760, lng: 72.8777, lastUpdated: new Date().toISOString(), trend: 'decreasing', capacity: 20, rechargeRate: 1.5 },
  { id: 3, name: 'Bangalore South', state: 'Karnataka', status: 'critical', level: 3.1, lat: 12.2958, lng: 77.5936, lastUpdated: new Date().toISOString(), trend: 'decreasing', capacity: 18, rechargeRate: 0.8 },
  { id: 4, name: 'Chennai East', state: 'Tamil Nadu', status: 'moderate', level: 6.4, lat: 13.0827, lng: 80.2707, lastUpdated: new Date().toISOString(), trend: 'stable', capacity: 22, rechargeRate: 1.2 },
  { id: 5, name: 'Hyderabad North', state: 'Telangana', status: 'safe', level: 12.8, lat: 17.3850, lng: 78.4867, lastUpdated: new Date().toISOString(), trend: 'increasing', capacity: 28, rechargeRate: 2.5 },
  { id: 6, name: 'Kolkata Central', state: 'West Bengal', status: 'safe', level: 14.2, lat: 22.5726, lng: 88.3639, lastUpdated: new Date().toISOString(), trend: 'stable', capacity: 26, rechargeRate: 2.2 },
  { id: 7, name: 'Pune West', state: 'Maharashtra', status: 'moderate', level: 7.8, lat: 18.5204, lng: 73.8567, lastUpdated: new Date().toISOString(), trend: 'decreasing', capacity: 19, rechargeRate: 1.3 },
  { id: 8, name: 'Ahmedabad North', state: 'Gujarat', status: 'critical', level: 4.2, lat: 23.0225, lng: 72.5714, lastUpdated: new Date().toISOString(), trend: 'decreasing', capacity: 17, rechargeRate: 0.9 },
  { id: 9, name: 'Jaipur Central', state: 'Rajasthan', status: 'moderate', level: 8.1, lat: 26.9124, lng: 75.7873, lastUpdated: new Date().toISOString(), trend: 'stable', capacity: 21, rechargeRate: 1.4 },
  { id: 10, name: 'Lucknow East', state: 'Uttar Pradesh', status: 'safe', level: 13.5, lat: 26.8467, lng: 80.9462, lastUpdated: new Date().toISOString(), trend: 'increasing', capacity: 27, rechargeRate: 2.3 },
];

export const fallbackStats = {
  total: fallbackStations.length,
  safe: fallbackStations.filter(s => s.status === 'safe').length,
  moderate: fallbackStations.filter(s => s.status === 'moderate').length,
  critical: fallbackStations.filter(s => s.status === 'critical').length,
  averageLevel: (fallbackStations.reduce((sum, s) => sum + s.level, 0) / fallbackStations.length).toFixed(1),
  lastUpdated: new Date().toISOString(),
  byState: fallbackStations.reduce((acc, station) => {
    if (!acc[station.state]) {
      acc[station.state] = { total: 0, safe: 0, moderate: 0, critical: 0 };
    }
    acc[station.state].total++;
    acc[station.state][station.status as keyof typeof acc[string]]++;
    return acc;
  }, {} as Record<string, any>)
};

export const generateFallbackHistory = (stationId: number) => {
  const history = [];
  const now = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // Generate realistic water level variation based on station
    const station = fallbackStations.find(s => s.id === stationId);
    const baseLevel = station ? station.level : 10;
    const variation = Math.sin(i * 0.2) * 2 + Math.random() * 1.5 - 0.75;
    
    history.push({
      date: date.toISOString().split('T')[0],
      level: Number(Math.max(1, baseLevel + variation).toFixed(1)),
      rechargeRate: Math.random() * 3,
      timestamp: date.toISOString()
    });
  }

  return { stationId, history };
};

export const fallbackApi = {
  async healthCheck() {
    return Promise.resolve({ status: 'fallback mode' });
  },

  async initializeStations() {
    return Promise.resolve({ message: 'Using fallback data', count: fallbackStations.length });
  },

  async getStations() {
    return Promise.resolve({ stations: fallbackStations });
  },

  async getStation(id: number) {
    const station = fallbackStations.find(s => s.id === id);
    if (!station) {
      throw new Error('Station not found');
    }
    return Promise.resolve({ station });
  },

  async getStationsByState(state: string) {
    const stateStations = fallbackStations.filter(s => 
      s.state.toLowerCase() === state.toLowerCase()
    );
    return Promise.resolve({ stations: stateStations, count: stateStations.length });
  },

  async getStationHistory(id: number) {
    return Promise.resolve(generateFallbackHistory(id));
  },

  async searchStations(query: string) {
    const results = fallbackStations.filter(station => 
      station.name.toLowerCase().includes(query.toLowerCase()) ||
      station.state.toLowerCase().includes(query.toLowerCase())
    );
    return Promise.resolve({ results, count: results.length });
  },

  async getStats() {
    return Promise.resolve({ stats: fallbackStats });
  },

  async updateStation(id: number, data: { level: number; trend: string }) {
    // Simulate update in fallback mode
    return Promise.resolve({ 
      message: "Station updated (fallback mode)", 
      station: { ...fallbackStations.find(s => s.id === id), ...data }
    });
  },

  // Auth functions return mock data in fallback mode
  async signup(userData: any) {
    return Promise.resolve({ 
      message: "User created (fallback mode)", 
      user: { id: 'fallback-user', ...userData }
    });
  },

  async getProfile(accessToken: string) {
    return Promise.resolve({ 
      profile: { 
        id: 'fallback-user', 
        email: 'demo@example.com', 
        name: 'Demo User', 
        role: 'general',
        preferences: { language: 'english', simplifiedMode: false }
      }
    });
  },

  async updateProfile(accessToken: string, updates: any) {
    return Promise.resolve({ 
      message: "Profile updated (fallback mode)", 
      profile: { id: 'fallback-user', ...updates }
    });
  }
};