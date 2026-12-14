import { create } from 'zustand'

export type InteractionStatus = 'idle' | 'flying' | 'focused' | 'returning'
export type InteractiveTarget = 'pinboard' | 'map' | 'books' | 'book-detail' | 'contact'
export type QualityMode = 'high' | 'low'

interface PortfolioState {
  status: InteractionStatus
  activeTarget: InteractiveTarget | null
  hoveredTarget: InteractiveTarget | 'lamp' | null
  selectedBookId: string | null
  lampOn: boolean
  quality: QualityMode
  muted: boolean
  setHoveredTarget: (target: InteractiveTarget | 'lamp' | null) => void
  toggleLamp: () => void
  setQuality: (quality: QualityMode) => void
  toggleMuted: () => void
}

export const usePortfolioStore = create<PortfolioState>((set) => ({
  status: 'idle',
  activeTarget: null,
  hoveredTarget: null,
  selectedBookId: null,
  lampOn: false,
  quality: 'high',
  muted: true,
  setHoveredTarget: (hoveredTarget) => set({ hoveredTarget }),
  toggleLamp: () => set((state) => ({ lampOn: !state.lampOn })),
  setQuality: (quality) => set({ quality }),
  toggleMuted: () => set((state) => ({ muted: !state.muted })),
}))
