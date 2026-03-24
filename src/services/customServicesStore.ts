import { customServicesDb, CustomService as DbCustomService } from '../lib/db'

export type CustomService = DbCustomService

const listeners: Set<(services: CustomService[]) => void> = new Set()
let cache: CustomService[] | null = null

async function notifyAll() {
  const services = await customServicesStore.getAll()
  listeners.forEach(fn => fn(services))
}

export const customServicesStore = {
  async getAll(): Promise<CustomService[]> {
    const result = await customServicesDb.getAll()
    cache = result
    return result
  },
  async add(service: Omit<CustomService, 'isCustom' | 'created_at'>): Promise<CustomService> {
    const result = await customServicesDb.create({ ...service, isCustom: true })
    await notifyAll()
    return result || ({ ...service, isCustom: true, created_at: new Date().toISOString() } as CustomService)
  },
  async update(id: string, updates: Partial<CustomService>): Promise<void> {
    await customServicesDb.update(id, updates)
    await notifyAll()
  },
  async delete(id: string): Promise<void> {
    await customServicesDb.delete(id)
    await notifyAll()
  },
  subscribe(callback: (services: CustomService[]) => void): () => void {
    listeners.add(callback)
    if (cache !== null) {
      setTimeout(() => callback(cache!), 0)
    } else {
      customServicesStore.getAll().then(s => callback(s))
    }
    return () => { listeners.delete(callback) }
  }
}
