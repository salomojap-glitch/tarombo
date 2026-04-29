import { create } from 'zustand';

interface TreeState {
  rootPersonId: string | null;
  selectedPersonId: string | null;

  setRootPersonId: (id: string | null) => void;
  setSelectedPersonId: (id: string | null) => void;
  reset: () => void;
}

export const useTreeStore = create<TreeState>((set) => ({
  rootPersonId: null,
  selectedPersonId: null,

  setRootPersonId: (id) => set({ rootPersonId: id }),
  setSelectedPersonId: (id) => set({ selectedPersonId: id }),
  reset: () => set({ rootPersonId: null, selectedPersonId: null })
}));

