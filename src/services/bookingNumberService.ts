import { settingsDb, bookingCounterDb } from '../lib/db'

export interface BookingNumberSettings {
  prefix: string; separator: string; includeYear: boolean; yearFormat: 'YYYY' | 'YY';
  includeMonth: boolean; paddingDigits: number; startingNumber: number; currentCounter: number; resetAnnually: boolean;
}

const defaultSettings: BookingNumberSettings = {
  prefix: 'ENQ', separator: '-', includeYear: true, yearFormat: 'YYYY',
  includeMonth: false, paddingDigits: 3, startingNumber: 1, currentCounter: 1, resetAnnually: true,
}

export const bookingNumberService = {
  async getSettings(): Promise<BookingNumberSettings> {
    try {
      const sysSettings = await settingsDb.get('systemSettings')
      if (sysSettings?.bookingNumber) {
        const bn = sysSettings.bookingNumber
        return {
          prefix: bn.prefix || 'ENQ', separator: bn.separator || '-', includeYear: bn.includeYear ?? true,
          yearFormat: bn.yearFormat || 'YYYY', includeMonth: bn.includeMonth ?? false, paddingDigits: bn.paddingDigits || 3,
          startingNumber: bn.sequenceStart || 1, currentCounter: bn.currentCounter || 1, resetAnnually: bn.resetAnnually ?? true,
        }
      }
    } catch {}
    return defaultSettings
  },

  async generate(enquiryRef?: string): Promise<string> {
    await bookingCounterDb.ensureExists()
    if (enquiryRef) {
      const existing = await this.getByEnquiryRef(enquiryRef)
      if (existing) return existing
    }
    const settings = await this.getSettings()
    const counterData = await bookingCounterDb.get()
    const year = new Date().getFullYear()
    let counter = settings.startingNumber
    let existingMap: Record<string, string> = {}
    if (counterData) {
      existingMap = counterData.enquiry_ref_map || {}
      if (settings.resetAnnually && counterData.year !== year) { counter = settings.startingNumber }
      else { counter = counterData.counter }
    }
    const month = String(new Date().getMonth() + 1).padStart(2, '0')
    const paddedNumber = String(counter).padStart(settings.paddingDigits, '0')
    const sep = settings.separator
    let bookingNumber = settings.prefix
    if (settings.includeYear) bookingNumber += sep + (settings.yearFormat === 'YY' ? String(year).slice(-2) : String(year))
    if (settings.includeMonth) bookingNumber += sep + month
    bookingNumber += sep + paddedNumber
    if (enquiryRef) existingMap[enquiryRef] = bookingNumber
    await bookingCounterDb.update(counter + 1, year, existingMap)
    return bookingNumber
  },

  async getByEnquiryRef(enquiryRef: string): Promise<string | null> {
    const data = await bookingCounterDb.get()
    return data?.enquiry_ref_map?.[enquiryRef] || null
  },

  async removeMapping(enquiryRef: string): Promise<void> {
    const data = await bookingCounterDb.get()
    if (data) {
      const map = { ...data.enquiry_ref_map }
      delete map[enquiryRef]
      await bookingCounterDb.update(data.counter, data.year, map)
    }
  },

  async resetCounter(): Promise<void> {
    const settings = await this.getSettings()
    await bookingCounterDb.update(settings.startingNumber, new Date().getFullYear(), {})
  },

  preview(settings: BookingNumberSettings, num?: number): string {
    const counter = num || settings.startingNumber
    const year = new Date().getFullYear()
    const month = String(new Date().getMonth() + 1).padStart(2, '0')
    const paddedNumber = String(counter).padStart(settings.paddingDigits, '0')
    const sep = settings.separator
    let bookingNumber = settings.prefix
    if (settings.includeYear) bookingNumber += sep + (settings.yearFormat === 'YY' ? String(year).slice(-2) : String(year))
    if (settings.includeMonth) bookingNumber += sep + month
    bookingNumber += sep + paddedNumber
    return bookingNumber
  }
}
