import { create } from 'zustand'

export type InteractionStatus = 'idle' | 'flying' | 'focused' | 'returning'
export type FocusableTarget = 'pinboard' | 'map' | 'books' | 'contact'
export type InteractiveTarget = FocusableTarget | 'lamp'
export type QualityMode = 'high' | 'low'
export type BookStage = 'stacked' | 'grabbing' | 'open' | 'returning'
export type ContactStage = 'idle' | 'writing' | 'folding' | 'sent'
export type ContactField = 'name' | 'email' | 'message'

export const FOCUSABLE_ORDER: FocusableTarget[] = ['pinboard', 'map', 'books', 'contact']

interface PortfolioState {
  status: InteractionStatus
  activeTarget: FocusableTarget | null
  hoveredTarget: InteractiveTarget | null
  hoveredLabel: string | null

  // Project books state
  hoveredBookId: string | null
  selectedBookId: string | null
  bookStage: BookStage

  // Contact paper & quill state
  contactStage: ContactStage
  activeContactField: ContactField | null
  lastTypedAt: number

  // Room & preferences
  lampOn: boolean
  quality: QualityMode
  muted: boolean
  quickViewOpen: boolean

  setHoveredTarget: (target: InteractiveTarget | null, label?: string | null) => void
  setHoveredBookId: (id: string | null, label?: string | null) => void
  focusTarget: (target: FocusableTarget) => void
  openBook: (id: string) => void
  setBookStage: (stage: BookStage) => void
  setContactStage: (stage: ContactStage) => void
  notifyTyping: (field: ContactField | null) => void
  markFocused: () => void
  requestReturn: () => void
  completeReturn: () => void
  toggleLamp: () => void
  setQuality: (quality: QualityMode) => void
  toggleMuted: () => void
  setQuickViewOpen: (open: boolean) => void
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  status: 'idle',
  activeTarget: null,
  hoveredTarget: null,
  hoveredLabel: null,
  hoveredBookId: null,
  selectedBookId: null,
  bookStage: 'stacked',
  contactStage: 'idle',
  activeContactField: null,
  lastTypedAt: 0,
  lampOn: false,
  quality: 'high',
  muted: true,
  quickViewOpen: false,

  setHoveredTarget: (hoveredTarget, hoveredLabel = null) =>
    set({ hoveredTarget, hoveredLabel: hoveredTarget ? hoveredLabel : null }),

  setHoveredBookId: (hoveredBookId, hoveredLabel = null) =>
    set({
      hoveredBookId,
      hoveredTarget: hoveredBookId ? 'books' : null,
      hoveredLabel: hoveredBookId ? hoveredLabel : null,
    }),

  focusTarget: (target) => {
    const { status } = get()
    if (status !== 'idle') return
    set({
      status: 'flying',
      activeTarget: target,
      hoveredTarget: null,
      hoveredLabel: null,
      hoveredBookId: null,
      contactStage: target === 'contact' ? 'writing' : 'idle',
    })
  },

  openBook: (id) => {
    const { status, activeTarget } = get()
    if (status !== 'idle' && !(status === 'focused' && activeTarget === 'books')) return
    set({
      status: status === 'idle' ? 'flying' : 'focused',
      activeTarget: 'books',
      selectedBookId: id,
      hoveredBookId: null,
      hoveredTarget: null,
      hoveredLabel: null,
      bookStage: 'grabbing',
    })
  },

  setBookStage: (bookStage) => set({ bookStage }),

  setContactStage: (contactStage) => set({ contactStage }),

  notifyTyping: (field) =>
    set({
      activeContactField: field,
      lastTypedAt: typeof performance !== 'undefined' ? performance.now() : Date.now(),
    }),

  markFocused: () => {
    const { status, activeTarget } = get()
    if (status === 'flying') {
      set({
        status: 'focused',
        contactStage: activeTarget === 'contact' ? 'writing' : get().contactStage,
      })
    }
  },

  requestReturn: () => {
    const { status, activeTarget, selectedBookId } = get()
    if (status === 'focused' || status === 'flying') {
      set({
        status: 'returning',
        hoveredTarget: null,
        hoveredLabel: null,
        hoveredBookId: null,
        bookStage: activeTarget === 'books' && selectedBookId ? 'returning' : 'stacked',
      })
    }
  },

  completeReturn: () =>
    set({
      status: 'idle',
      activeTarget: null,
      selectedBookId: null,
      bookStage: 'stacked',
      activeContactField: null,
      contactStage: get().contactStage === 'sent' ? 'sent' : 'idle',
    }),

  toggleLamp: () => set((state) => ({ lampOn: !state.lampOn })),

  setQuality: (quality) => set({ quality }),

  toggleMuted: () => set((state) => ({ muted: !state.muted })),

  setQuickViewOpen: (quickViewOpen) => set({ quickViewOpen }),
}))
