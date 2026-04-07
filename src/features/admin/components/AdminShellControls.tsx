import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

type PrimaryAction = {
  label: string
  onClick: () => void
  disabled?: boolean
  loading?: boolean
}

type AdminShellControlsValue = {
  searchValue: string
  setSearchValue: (value: string) => void
  primaryAction: PrimaryAction | null
  setPrimaryAction: (action: PrimaryAction | null) => void
}

const AdminShellControlsContext = createContext<AdminShellControlsValue | null>(null)

export function AdminShellControlsProvider({ children }: { children: ReactNode }) {
  const [searchValue, setSearchValue] = useState('')
  const [primaryAction, setPrimaryAction] = useState<PrimaryAction | null>(null)

  const value = useMemo(
    () => ({ searchValue, setSearchValue, primaryAction, setPrimaryAction }),
    [primaryAction, searchValue],
  )

  return (
    <AdminShellControlsContext.Provider value={value}>
      {children}
    </AdminShellControlsContext.Provider>
  )
}

export function useAdminShellControls() {
  const value = useContext(AdminShellControlsContext)

  if (!value) {
    throw new Error('useAdminShellControls must be used within AdminShellControlsProvider.')
  }

  return value
}

