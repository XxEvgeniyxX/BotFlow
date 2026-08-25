/* eslint-disable @typescript-eslint/no-namespace */

export namespace ClientTypes {
    export type AppSections = {
        main: "Главная страница"
        accounts: "Аккаунты"
        control: "Управление"
    }
    export interface AccountData {
        id: number;
        apiId: number;
        apiHash: string;
        session: string;
        userInfo: any;
        botId: number;
    }
    export type ChannelType = "source_channels" | "target_channels" 
}