import { create } from 'zustand'
import { GRAPHICS, INITIAL_MUTED, INITIAL_QUALITY, saveMuted } from '@/systems/preferences'

export type InteractionStatus = 'idle' | 'flying' | 'focused' | 'returning'
export type FocusableTarget = 'pinboard' | 'map' | 'books' | 'contact'
export type InteractiveTarget = FocusableTarget | 'lamp'
export type QualityMode = 'high' | 'low'
export type BookStage = 'stacked' | 'grabbing' | 'open' | 'returning'
export type ContactStage = 'idle' | 'writing' | 'folding' | 'sent'
/** Watchtower drawing up, zooming at its window, fading into the cabin, gone */
export type IntroStage = 'loading' | 'zooming' | 'arriving' | 'done'
export type ContactField = 'name' | 'email' | 'message'

export const FOCUSABLE_ORDER: FocusableTarget[] = ['pinboard', 'map', 'books', 'contact']

interface PortfolioState {
  introStage: IntroStage
  /** 0 to 1 */
  loadProgress: number
  /** The cabin has been drawn and can be shown */
  sceneReady: boolean
  sceneFailed: boolean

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
  creditsOpen: boolean

  setIntroStage: (stage: IntroStage) => void
  reportProgress: (progress: number) => void
  markSceneReady: () => void
  markSceneFailed: () => void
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
  lowerQuality: () => void
  toggleMuted: () => void
  setCreditsOpen: (open: boolean) => void
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  introStage: GRAPHICS.webgl ? 'loading' : 'done',
  loadProgress: 0,
  sceneReady: false,
  sceneFailed: !GRAPHICS.webgl,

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
  quality: INITIAL_QUALITY,
  muted: INITIAL_MUTED,
  creditsOpen: false,

  setIntroStage: (introStage) => set({ introStage }),

  reportProgress: (progress) => set((state) => ({ loadProgress: Math.max(state.loadProgress, progress) })),

  markSceneReady: () => set({ sceneReady: true, loadProgress: 1 }),

  markSceneFailed: () => set({ sceneFailed: true, introStage: 'done' }),

  setHoveredTarget: (hoveredTarget, hoveredLabel = null) =>
    set({ hoveredTarget, hoveredLabel: hoveredTarget ? hoveredLabel : null }),

  setHoveredBookId: (hoveredBookId, hoveredLabel = null) =>
    set({
      hoveredBookId,
      hoveredTarget: hoveredBookId ? 'books' : null,
      hoveredLabel: hoveredBookId ? hoveredLabel : null,
    }),

  focusTarget: (target) => {
    const { status, introStage } = get()
    if (status !== 'idle' || introStage !== 'done') return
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

  lowerQuality: () => set({ quality: 'low' }),

  toggleMuted: () => {
    const muted = !get().muted
    saveMuted(muted)
    set({ muted })
  },

  setCreditsOpen: (creditsOpen) => set({ creditsOpen }),
}))
