// Booking Number Service
// Generates booking numbers ONLY when status is changed to "Confirmed"
// Format: ENQ-2025-001 (configurable via Settings)

const STORAGE_KEY = 'bookingNumberCounter'
const SETTINGS_KEY = 'bookingNumberSettings'
const CONFIRMED_NUMBERS_KEY = 'confirmedBookingNumbers'

export interface BookingNumberSettings {
  prefix: string
  separator: string
  includeYear: boolean
  yearFormat: 'YYYY' | 'YY'
  includeMonth: boolean
  paddingDigits: number
  startingNumber: number
  currentCounter: number
  resetAnnually: boolean
}

const defaultSettings: BookingNumberSettings = {
  prefix: 'ENQ',
  separator: '-',
  includeYear: true,
  yearFormat: 'YYYY',
  includeMonth: false,
  paddingDigits: 3,
  startingNumber: 1,
  currentCounter: 1,
  resetAnnually: true,
}

export const bookingNumberService = {
  getSettings(): BookingNumberSettings {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY)
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings
    } catch {
      return defaultSettings
    }
  },

  saveSettings(settings: BookingNumberSettings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  },

  getCurrentCounter(): number {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const data = JSON.parse(saved)
        // Check if we need to reset annually
        const settings = this.getSettings()
        if (settings.resetAnnually) {
          const currentYear = new Date().getFullYear()
          if (data.year !== currentYear) {
            // New year - reset counter
            const newData = { counter: settings.startingNumber, year: currentYear }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newData))
            return settings.startingNumber
          }
        }
        return data.counter || settings.startingNumber
      }
      const settings = this.getSettings()
      return settings.startingNumber
    } catch {
      return 1
    }
  },

  // Generate booking number - called ONLY when status = Confirmed
  generate(enquiryRef?: string): string {
    // Check if this enquiry already has a booking number
    if (enquiryRef) {
      const existing = this.getByEnquiryRef(enquiryRef)
      if (existing) return existing
    }

    const settings = this.getSettings()
    const counter = this.getCurrentCounter()
    const year = new Date().getFullYear()
    const month = String(new Date().getMonth() + 1).padStart(2, '0')

    // Format number with padding
    const paddedNumber = String(counter).padStart(settings.paddingDigits, '0')

    // Build the booking number
    let bookingNumber = settings.prefix
    const sep = settings.separator

    if (settings.includeYear) {
      const yearStr = settings.yearFormat === 'YY' ? String(year).slice(-2) : String(year)
      bookingNumber += sep + yearStr
    }

    if (settings.includeMonth) {
      bookingNumber += sep + month
    }

    bookingNumber += sep + paddedNumber

    // Increment counter
    const nextCounter = counter + 1
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ counter: nextCounter, year }))

    // Update settings counter
    const updatedSettings = { ...settings, currentCounter: nextCounter }
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updatedSettings))

    // Save the mapping of enquiry ref to booking number
    if (enquiryRef) {
      this.saveMapping(enquiryRef, bookingNumber)
    }

    return bookingNumber
  },

  // Save enquiry ref → booking number mapping
  saveMapping(enquiryRef: string, bookingNumber: string) {
    try {
      const existing = JSON.parse(localStorage.getItem(CONFIRMED_NUMBERS_KEY) || '{}')
      existing[enquiryRef] = bookingNumber
      localStorage.setItem(CONFIRMED_NUMBERS_KEY, JSON.stringify(existing))
    } catch {}
  },

  // Get booking number by enquiry ref (prevents duplicates)
  getByEnquiryRef(enquiryRef: string): string | null {
    try {
      const existing = JSON.parse(localStorage.getItem(CONFIRMED_NUMBERS_KEY) || '{}')
      return existing[enquiryRef] || null
    } catch {
      return null
    }
  },

  // Remove mapping when status changed away from Confirmed
  removeMapping(enquiryRef: string) {
    try {
      const existing = JSON.parse(localStorage.getItem(CONFIRMED_NUMBERS_KEY) || '{}')
      delete existing[enquiryRef]
      localStorage.setItem(CONFIRMED_NUMBERS_KEY, JSON.stringify(existing))
    } catch {}
  },

  // Reset counter (admin only)
  resetCounter() {
    const settings = this.getSettings()
    const year = new Date().getFullYear()
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ counter: settings.startingNumber, year }))
  },

  // Preview format without incrementing
  preview(settings: BookingNumberSettings, num?: number): string {
    const counter = num || settings.startingNumber
    const year = new Date().getFullYear()
    const month = String(new Date().getMonth() + 1).padStart(2, '0')
    const paddedNumber = String(counter).padStart(settings.paddingDigits, '0')
    const sep = settings.separator

    let bookingNumber = settings.prefix
    if (settings.includeYear) {
      const yearStr = settings.yearFormat === 'YY' ? String(year).slice(-2) : String(year)
      bookingNumber += sep + yearStr
    }
    if (settings.includeMonth) {
      bookingNumber += sep + month
    }
    bookingNumber += sep + paddedNumber
    return bookingNumber
  }
}
