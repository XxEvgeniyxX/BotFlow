import { useState } from "react";

import { TabSwitcher, ContentWrapper } from "@/components";
import { useManagement_selectedTab } from "@/hooks";

import classes from "./_Interface.module.scss";
import { SettingsTab, ProcessingSchemesTab, AiPromptsTab, ChannelsTab} from "./Tabs/index";


const TABS = [
  { id: "0", title: "Учетные данные", component: <SettingsTab />, header: "Учетные данные Telegram & OpenAI" },
  { id: "1", title: "Схема каналов", component: <ProcessingSchemesTab />, header: "Схема обработки контента" },
  { id: "2", title: "Промпты AI", component: <AiPromptsTab />, header: "Промпты для AI обработки контента" },
  { id: "3", title: "Каналы", component: <ChannelsTab />, header: "Настройка Telegram каналов" },
];

export const Interface = () => {
  const { selectedTabId, setTabId } = useManagement_selectedTab()
  const currentTab = TABS.find(tab => tab.id === selectedTabId);

  return (
    <div className={classes.settings}>
      <div className={classes.choice_setting}>
        <TabSwitcher tabs={TABS} onTabChange={setTabId} height={60} startTabId={selectedTabId}/>
      </div>
      <div className={classes.settings_window}>
        <ContentWrapper title={currentTab?.header}>
          {currentTab?.component}
        </ContentWrapper>
      </div>
    </div>
  );
};
