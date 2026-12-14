import type { ContactField } from '@/stores/usePortfolioStore'

export const CONTACT_FOLD_DURATION_MS = 2080

export const FIELD_Z: Record<ContactField, number> = {
  name: -0.09,
  email: -0.02,
  message: 0.065,
}

export const INKWELL_REST: [number, number, number] = [0.205, 0.032, -0.1]
export const ENVELOPE_REST_POS: [number, number, number] = [-0.27, 0.005, -0.02]
export const STAMP_REST_POS: [number, number, number] = [0.22, 0.008, 0.1]
