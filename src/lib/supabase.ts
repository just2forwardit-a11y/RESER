import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  'https://midhdjivonjamnqtjmb.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pZGhkaml2b25jamFtbnF0am1iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNDkwMjcsImV4cCI6MjA4OTgyNTAyN30.qImHA4CJalLvAwDiqmRfsZlNPC9VxpRRLoNJ9p2xPpI'
)
