import { supabase } from './supabase'

export interface Agent {
  id?: string; company: string; contact?: string; email?: string; phone?: string; country?: string;
  city?: string; address?: string; website?: string; notes?: string; reservation_exec?: string;
  sales_person?: string; total_bookings?: number; total_revenue?: string; status?: string; created_at?: string;
}
export interface Enquiry {
  id?: string; reference: string; agent_id?: string; agent_name?: string; adult_count?: number;
  child_count?: number; infant_count?: number; check_in?: string; check_out?: string; destination?: string;
  status?: string; services?: string[]; hotel_data?: any; requirements?: any; booking_number?: string;
  created_by?: string; created_at?: string;
}
export interface Guest {
  id?: string; enquiry_id?: string; title?: string; first_name: string; last_name: string;
  nationality?: string; date_of_birth?: string; passport_number?: string; passport_expiry?: string;
  email?: string; phone?: string; age_type?: string; agent_name?: string; total_bookings?: number;
  last_visit?: string; created_at?: string;
}
export interface Quote {
  id?: string; quote_number: string; enquiry_id?: string; enquiry_ref?: string; items?: any[];
  summary?: any; notes?: string; status?: string; valid_until?: string; currency?: string; created_at?: string;
}
export interface AppUser {
  id?: string; name: string; email: string; password: string; role?: string; phone?: string; status?: string; created_at?: string;
}
export interface Role {
  id: string; name: string; color?: string; description?: string; is_default?: boolean; permissions?: string[];
}
export interface CustomService {
  id: string; name: string; icon?: string; color?: string; description?: string; created_by?: string; created_at?: string; isCustom?: true;
}
export interface RateSource {
  id: string; service_type: string; name: string; icon?: string; source_type?: string; color?: string;
  status?: string; last_sync?: string; rate_count?: number; config?: any;
}
export interface RateRow {
  id: string; service_type: string; source_id: string; row_data: Record<string, string>; created_at?: string;
}

export const agentsDb = {
  async getAll(): Promise<Agent[]> {
    const { data, error } = await supabase.from('agents').select('*').order('company')
    if (error) { console.warn('agentsDb.getAll:', error.message); return [] }
    return data || []
  },
  async create(agent: Agent): Promise<Agent | null> {
    const { data, error } = await supabase.from('agents').insert(agent).select().single()
    if (error) { console.warn('agentsDb.create:', error.message); return null }
    return data
  },
  async update(id: string, updates: Partial<Agent>): Promise<Agent | null> {
    const { data, error } = await supabase.from('agents').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single()
    if (error) { console.warn('agentsDb.update:', error.message); return null }
    return data
  },
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase.from('agents').delete().eq('id', id)
    if (error) { console.warn('agentsDb.delete:', error.message); return false }
    return true
  }
}

export const enquiriesDb = {
  async getAll(): Promise<Enquiry[]> {
    const { data, error } = await supabase.from('enquiries').select('*').order('created_at', { ascending: false })
    if (error) { console.warn('enquiriesDb.getAll:', error.message); return [] }
    return data || []
  },
  async getById(id: string): Promise<Enquiry | null> {
    const { data, error } = await supabase.from('enquiries').select('*').eq('id', id).single()
    if (error) { console.warn('enquiriesDb.getById:', error.message); return null }
    return data
  },
  async create(enquiry: Enquiry): Promise<Enquiry | null> {
    const { data, error } = await supabase.from('enquiries').insert(enquiry).select().single()
    if (error) { console.warn('enquiriesDb.create:', error.message); return null }
    return data
  },
  async update(id: string, updates: Partial<Enquiry>): Promise<Enquiry | null> {
    const { data, error } = await supabase.from('enquiries').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single()
    if (error) { console.warn('enquiriesDb.update:', error.message); return null }
    return data
  },
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase.from('enquiries').delete().eq('id', id)
    if (error) { console.warn('enquiriesDb.delete:', error.message); return false }
    return true
  },
  async generateReference(): Promise<string> {
    const year = new Date().getFullYear()
    const { data } = await supabase.from('enquiries').select('reference').like('reference', `ENQ-${year}-%`).order('reference', { ascending: false }).limit(1)
    const lastNum = data && data.length > 0 ? parseInt(data[0].reference.split('-').pop() || '0', 10) : 0
    return `ENQ-${year}-${String(lastNum + 1).padStart(3, '0')}`
  }
}

export const guestsDb = {
  async getAll(): Promise<Guest[]> {
    const { data, error } = await supabase.from('guests').select('*').order('last_name')
    if (error) { console.warn('guestsDb.getAll:', error.message); return [] }
    return data || []
  },
  async getByEnquiry(enquiryId: string): Promise<Guest[]> {
    const { data, error } = await supabase.from('guests').select('*').eq('enquiry_id', enquiryId)
    if (error) { console.warn('guestsDb.getByEnquiry:', error.message); return [] }
    return data || []
  },
  async create(guest: Guest): Promise<Guest | null> {
    const { data, error } = await supabase.from('guests').insert(guest).select().single()
    if (error) { console.warn('guestsDb.create:', error.message); return null }
    return data
  },
  async update(id: string, updates: Partial<Guest>): Promise<Guest | null> {
    const { data, error } = await supabase.from('guests').update(updates).eq('id', id).select().single()
    if (error) { console.warn('guestsDb.update:', error.message); return null }
    return data
  },
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase.from('guests').delete().eq('id', id)
    if (error) { console.warn('guestsDb.delete:', error.message); return false }
    return true
  }
}

export const quotesDb = {
  async getAll(): Promise<Quote[]> {
    const { data, error } = await supabase.from('quotes').select('*').order('created_at', { ascending: false })
    if (error) { console.warn('quotesDb.getAll:', error.message); return [] }
    return data || []
  },
  async getById(id: string): Promise<Quote | null> {
    const { data, error } = await supabase.from('quotes').select('*').eq('id', id).single()
    if (error) { console.warn('quotesDb.getById:', error.message); return null }
    return data
  },
  async getByEnquiryId(enquiryId: string): Promise<Quote[]> {
    const { data, error } = await supabase.from('quotes').select('*').eq('enquiry_id', enquiryId)
    if (error) { console.warn('quotesDb.getByEnquiryId:', error.message); return [] }
    return data || []
  },
  async create(quote: Quote): Promise<Quote | null> {
    const { data, error } = await supabase.from('quotes').insert(quote).select().single()
    if (error) { console.warn('quotesDb.create:', error.message); return null }
    return data
  },
  async update(id: string, updates: Partial<Quote>): Promise<Quote | null> {
    const { data, error } = await supabase.from('quotes').update({ ...updates, updated_at: new Date().toISOString() }).eq('id', id).select().single()
    if (error) { console.warn('quotesDb.update:', error.message); return null }
    return data
  }
}

export const usersDb = {
  async getAll(): Promise<AppUser[]> {
    const { data, error } = await supabase.from('app_users').select('id, name, email, role, phone, status, created_at').order('name')
    if (error) { console.warn('usersDb.getAll:', error.message); return [] }
    return data || []
  },
  async login(email: string, password: string): Promise<AppUser | null> {
    const { data, error } = await supabase.from('app_users').select('*').eq('email', email).eq('password', password).eq('status', 'active').single()
    if (error) { console.warn('usersDb.login:', error.message); return null }
    return data
  },
  async create(user: AppUser): Promise<AppUser | null> {
    const { data, error } = await supabase.from('app_users').insert(user).select().single()
    if (error) { console.warn('usersDb.create:', error.message); return null }
    return data
  },
  async update(id: string, updates: Partial<AppUser>): Promise<AppUser | null> {
    const { data, error } = await supabase.from('app_users').update(updates).eq('id', id).select().single()
    if (error) { console.warn('usersDb.update:', error.message); return null }
    return data
  },
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase.from('app_users').delete().eq('id', id)
    if (error) { console.warn('usersDb.delete:', error.message); return false }
    return true
  }
}

export const rolesDb = {
  async getAll(): Promise<Role[]> {
    const { data, error } = await supabase.from('roles').select('*').order('name')
    if (error) { console.warn('rolesDb.getAll:', error.message); return [] }
    return data || []
  },
  async save(role: Role): Promise<Role | null> {
    const { data, error } = await supabase.from('roles').upsert(role).select().single()
    if (error) { console.warn('rolesDb.save:', error.message); return null }
    return data
  },
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase.from('roles').delete().eq('id', id)
    if (error) { console.warn('rolesDb.delete:', error.message); return false }
    return true
  }
}

export const customServicesDb = {
  async getAll(): Promise<CustomService[]> {
    const { data, error } = await supabase.from('custom_services').select('*').order('created_at')
    if (error) { console.warn('customServicesDb.getAll:', error.message); return [] }
    return (data || []).map(s => ({ ...s, isCustom: true as const }))
  },
  async create(service: Omit<CustomService, 'created_at'>): Promise<CustomService | null> {
    const { isCustom, ...rest } = service as any
    const { data, error } = await supabase.from('custom_services').insert(rest).select().single()
    if (error) { console.warn('customServicesDb.create:', error.message); return null }
    return { ...data, isCustom: true }
  },
  async update(id: string, updates: Partial<CustomService>): Promise<boolean> {
    const { isCustom, ...rest } = updates as any
    const { error } = await supabase.from('custom_services').update(rest).eq('id', id)
    if (error) { console.warn('customServicesDb.update:', error.message); return false }
    return true
  },
  async delete(id: string): Promise<boolean> {
    const { error } = await supabase.from('custom_services').delete().eq('id', id)
    if (error) { console.warn('customServicesDb.delete:', error.message); return false }
    return true
  }
}

export const rateSourcesDb = {
  async getForService(serviceType: string): Promise<RateSource[]> {
    const { data, error } = await supabase.from('rate_sources').select('*').eq('service_type', serviceType)
    if (error) { console.warn('rateSourcesDb.getForService:', error.message); return [] }
    return data || []
  },
  async saveAll(serviceType: string, sources: RateSource[]): Promise<boolean> {
    const rows = sources.map(s => ({ ...s, service_type: serviceType }))
    const { error } = await supabase.from('rate_sources').upsert(rows)
    if (error) { console.warn('rateSourcesDb.saveAll:', error.message); return false }
    return true
  },
  async updateRateCount(serviceType: string, sourceId: string, count: number): Promise<void> {
    await supabase.from('rate_sources').update({ rate_count: count }).eq('service_type', serviceType).eq('id', sourceId)
  }
}

export const ratesDb = {
  async getForSource(serviceType: string, sourceId: string): Promise<RateRow[]> {
    const { data, error } = await supabase.from('rates').select('*').eq('service_type', serviceType).eq('source_id', sourceId).order('created_at')
    if (error) { console.warn('ratesDb.getForSource:', error.message); return [] }
    return data || []
  },
  async upsertRow(row: RateRow): Promise<boolean> {
    const { error } = await supabase.from('rates').upsert({ ...row, updated_at: new Date().toISOString() })
    if (error) { console.warn('ratesDb.upsertRow:', error.message); return false }
    return true
  },
  async upsertMany(rows: RateRow[]): Promise<boolean> {
    if (rows.length === 0) return true
    const { error } = await supabase.from('rates').upsert(rows.map(r => ({ ...r, updated_at: new Date().toISOString() })))
    if (error) { console.warn('ratesDb.upsertMany:', error.message); return false }
    return true
  },
  async deleteRow(id: string): Promise<boolean> {
    const { error } = await supabase.from('rates').delete().eq('id', id)
    if (error) { console.warn('ratesDb.deleteRow:', error.message); return false }
    return true
  },
  async deleteAllForSource(serviceType: string, sourceId: string): Promise<boolean> {
    const { error } = await supabase.from('rates').delete().eq('service_type', serviceType).eq('source_id', sourceId)
    if (error) { console.warn('ratesDb.deleteAllForSource:', error.message); return false }
    return true
  }
}

export const settingsDb = {
  async get(key: string): Promise<any> {
    const { data, error } = await supabase.from('settings').select('value').eq('key', key).single()
    if (error) { console.warn('settingsDb.get:', key, error.message); return null }
    return data?.value ?? null
  },
  async set(key: string, value: any): Promise<boolean> {
    const { error } = await supabase.from('settings').upsert({ key, value, updated_at: new Date().toISOString() })
    if (error) { console.warn('settingsDb.set:', key, error.message); return false }
    return true
  }
}

export const bookingCounterDb = {
  async get(): Promise<{ counter: number; year: number; enquiry_ref_map: Record<string, string> } | null> {
    const { data, error } = await supabase.from('booking_counter').select('*').eq('id', 1).single()
    if (error) { console.warn('bookingCounterDb.get:', error.message); return null }
    return data
  },
  async update(counter: number, year: number, enquiryRefMap?: Record<string, string>): Promise<boolean> {
    const update: any = { counter, year }
    if (enquiryRefMap !== undefined) update.enquiry_ref_map = enquiryRefMap
    const { error } = await supabase.from('booking_counter').update(update).eq('id', 1)
    if (error) { console.warn('bookingCounterDb.update:', error.message); return false }
    return true
  },
  async ensureExists(): Promise<void> {
    const { data } = await supabase.from('booking_counter').select('id').eq('id', 1).single()
    if (!data) {
      await supabase.from('booking_counter').insert({ id: 1, counter: 1, year: new Date().getFullYear(), enquiry_ref_map: {} })
    }
  }
}
