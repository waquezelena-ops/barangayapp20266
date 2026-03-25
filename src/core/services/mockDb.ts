import AsyncStorage from '@react-native-async-storage/async-storage';

// Local storage keys
const DB_STORAGE_KEY = '@brgy_hub_v2_db';

export interface SyncMetadata {
  version: number;
  lastSyncedAt?: string;
  isDirty?: boolean;
}

export interface Profile extends SyncMetadata {
  id: string;
  fullName: string;
  username: string;
  email: string;
  mobileNumber: string;
  role: 'resident' | 'staff' | 'official' | 'admin';
  status: 'verified' | 'unverified';
  brgyId?: string;
  profileStrength?: number;
  lastActive?: string;
  birthday?: string;
  address?: {
    region: string;
    province: string;
    city: string;
    barangay: string;
    street?: string;
  };
}

export interface InventoryItem extends SyncMetadata {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  lastRestocked: string;
  minStockLevel: number;
}

export interface DocumentRequest extends SyncMetadata {
  id: string;
  residentId: string;
  type: string;
  status: 'pending' | 'processing' | 'ready' | 'received';
  date: string;
  notes?: string;
}
  
export interface SOSAlert extends SyncMetadata {
  id: string;
  residentId: string;
  status: 'active' | 'resolved' | 'dispatched';
  timestamp: string;
  location?: string;
}

export interface HealthAppointment extends SyncMetadata {
  id: string;
  residentId: string;
  type: string;
  date: string;
  time: string;
  location: string;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export interface LuponCase extends SyncMetadata {
  id: string;
  residentId: string;
  respondentName: string;
  complainantName: string;
  subject: string;
  description: string;
  status: 'pending' | 'scheduled' | 'resolved' | 'dismissed';
  hearingDate?: string;
  hearingTime?: string;
  createdAt: string;
  history: { date: string; action: string; note: string }[];
}

interface DBData {
  profiles: Profile[];
  inventory: InventoryItem[];
  documents: DocumentRequest[];
  sosAlerts: SOSAlert[];
  healthAppointments: HealthAppointment[];
  luponCases: LuponCase[];
}

class MockDB {
  private data: DBData = {
    profiles: [
      {
        id: '1',
        fullName: 'Admin User',
        username: 'admin123',
        email: 'admin@test.com',
        mobileNumber: '09171234567',
        role: 'admin',
        status: 'verified',
        brgyId: 'BRGY-ADM-001',
        profileStrength: 100,
        lastActive: 'Just Now',
        birthday: '1985-05-20',
        address: { region: 'NCR', province: 'Metro Manila', city: 'Parañaque', barangay: 'Sun Valley' },
        version: 1
      },
      {
        id: '2',
        fullName: 'Official User',
        username: 'captain2024',
        email: 'official@test.com',
        mobileNumber: '09177654321',
        role: 'official',
        status: 'verified',
        brgyId: 'BRGY-CAP-001',
        profileStrength: 95,
        lastActive: '10m ago',
        birthday: '1978-10-12',
        address: { region: 'NCR', province: 'Metro Manila', city: 'Parañaque', barangay: 'Sun Valley' },
        version: 1
      },
      {
        id: '3',
        fullName: 'Resident User',
        username: 'resident_01',
        email: 'resident@test.com',
        mobileNumber: '09181112233',
        role: 'resident',
        status: 'unverified',
        brgyId: 'BRGY-RES-452',
        profileStrength: 80,
        lastActive: '1h ago',
        birthday: '1995-03-15',
        address: { region: 'NCR', province: 'Metro Manila', city: 'Parañaque', barangay: 'Sun Valley' },
        version: 1
      },
      {
        id: '4',
        fullName: 'New Resident',
        username: 'unverified_user',
        email: 'newbie@test.com',
        mobileNumber: '09998887766',
        role: 'resident',
        status: 'unverified',
        profileStrength: 30,
        lastActive: '5m ago',
        address: { region: 'NCR', province: 'Metro Manila', city: 'Parañaque', barangay: 'Sun Valley' },
        version: 1
      }
    ],
    inventory: [
      { id: 'inv1', itemName: 'First Aid Kits', quantity: 45, unit: 'kits', status: 'In Stock', lastRestocked: '2024-03-15', minStockLevel: 20, version: 1 },
      { id: 'inv2', itemName: 'Solar Flashlights', quantity: 8, unit: 'units', status: 'Low Stock', lastRestocked: '2024-02-10', minStockLevel: 15, version: 1 }
    ],
    documents: [
      { id: 'doc1', residentId: '3', type: 'Barangay Clearance', status: 'ready', date: '2024-03-20', notes: 'Ready for pick-up at Window 2', version: 1 }
    ],
    sosAlerts: [
      { id: 'sos1', residentId: '3', status: 'active', timestamp: new Date().toISOString(), location: 'Zone 4, Block 12, Lot 5', version: 1 },
      { id: 'sos2', residentId: '2', status: 'dispatched', timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), location: 'Main Avenue near Brgy Hall', version: 1 }
    ],
    healthAppointments: [
      { id: 'h1', residentId: '3', type: 'Dental Checkup', date: 'Tomorrow', time: '09:30 AM', location: 'Room 402', status: 'upcoming', version: 1 }
    ],
    luponCases: [
      {
        id: 'case1',
        residentId: '3',
        respondentName: 'Juan Dela Cruz',
        complainantName: 'Resident User',
        subject: 'Boundary Dispute',
        description: 'Encroachment on personal property line in Backyard.',
        status: 'scheduled',
        hearingDate: '2024-03-25',
        hearingTime: '10:00 AM',
        createdAt: '2024-03-20',
        version: 1,
        history: [
          { date: '2024-03-20', action: 'Filed', note: 'Case filed by resident.' },
          { date: '2024-03-21', action: 'Scheduled', note: 'Mediation set for March 25.' }
        ]
      }
    ]
  };

  async init() {
    const saved = await AsyncStorage.getItem(DB_STORAGE_KEY);
    if (saved) {
      this.data = JSON.parse(saved);
    } else {
      await this.save();
    }
  }

  async save() {
    await AsyncStorage.setItem(DB_STORAGE_KEY, JSON.stringify(this.data));
  }

  query<T extends keyof DBData>(table: T): DBData[T] {
    return this.data[table];
  }

  update<T extends keyof DBData>(table: T, id: string, payload: Partial<DBData[T][number]>) {
    const idx = (this.data[table] as any[]).findIndex((i: any) => i.id === id);
    if (idx !== -1) {
      const current = this.data[table][idx];
      this.data[table][idx] = { 
        ...current, 
        ...payload, 
        version: (current.version || 0) + 1,
        isDirty: true 
      };
      this.save();
    }
  }

  insert<T extends keyof DBData>(table: T, payload: Omit<DBData[T][number], 'id' | 'version' | 'isDirty'>): DBData[T][number] {
    const id = Math.random().toString(36).substr(2, 9);
    let finalPayload = { ...payload };
    
    // Simulate Edge Intelligence for SOS
    if (table === 'sosAlerts') {
      const profile = this.data.profiles.find(p => p.id === (payload as any).residentId);
      const urgency = this.categorizeAlert((payload as any).location || '', profile);
      (finalPayload as any).urgency = urgency;
    }

    const newItem = { 
      id, 
      ...finalPayload,
      version: 1,
      isDirty: true
    } as any;
    (this.data[table] as any[]).push(newItem);
    this.save();
    return newItem;
  }

  async sync() {
    console.log('[SyncEngine] Scanning for dirty records...');
    // ...
  }

  // Phase 6: Edge Intelligence Simulation
  categorizeAlert(location: string, residentProfile: any) {
    console.log('[EdgeIntelligence] Analyzing SOS context...');
    let urgency = 'medium';
    if (location.toLowerCase().includes('zone 4') || location.toLowerCase().includes('block 12')) {
      urgency = 'high'; // Identified as high-risk zone
    }
    if (residentProfile?.profileStrength < 50) {
      urgency = 'high'; // New user or incomplete profile requires higher attention
    }
    console.log(`[EdgeIntelligence] Result: Urgency scored as ${urgency.toUpperCase()}`);
    return urgency;
  }
}

export const mockDB = new MockDB();
