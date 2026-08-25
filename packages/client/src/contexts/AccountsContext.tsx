import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { createContext, ReactNode, useContext, useMemo, useState } from "react";

import { router } from "@/router/router";


export interface AccountsContextType {
    accounts: ET.AccountData[] | undefined,
    isLoading: boolean,
    error: string | undefined,
    getAccounts: () => Promise<void>,
    deleteAccount: (accountId: number) => Promise<void>
}

const AccountsContext = createContext<AccountsContextType | undefined>(undefined)

export const AccountProvider = ({ children }: { children: ReactNode }) => {
    const [accounts, setAccounts] = useState<ET.AccountData[]>()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string>()
    
    const getAccounts = async () => {
        setIsLoading(true)
        const responce = await router.getAccounts()
        setIsLoading(false)

        if (responce.success) setAccounts(responce.data)
            else setError(responce.error)
    }
    const deleteAccount = async (accountId: number) => {
        const responce = await router.deleteAccount(accountId)

        if (responce.success) setAccounts(prev => prev?.filter(acc => acc.id !== accountId))
            else throw Error(responce.error)
    }

    const value = useMemo(() => ({accounts, isLoading, error, getAccounts, deleteAccount}), [accounts, isLoading])

    return (
        <AccountsContext.Provider value={value}>
            {children}
        </AccountsContext.Provider>
    )
}

export const useAccounts = () => {
    const context = useContext(AccountsContext)

    if (context === undefined) {
        throw new Error('useAccounts must be used within AccountProvider');
    }

    return context
}