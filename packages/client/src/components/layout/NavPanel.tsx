import { useState } from "react";

import { useMediaQuery } from "@/hooks";
import { useStore } from "@/store/Storage";
import { ClientTypes as CT } from "@/Types/ClientTypes";

import { BurgerButton } from "../ui/__index";

import classes from "./_Nav_Panel.module.scss";

//Главная страница  Управление  Медиа менеджер  Мониторинг  Аккаунты  Аналитика  Пользователи  Настройки - возможные вкладки
const section: CT.AppSections = {
  main: "Главная страница",
  accounts: "Аккаунты",
  control: "Управление",
};

export const NavPanel = () => {
  const setSection = useStore((state) => state.setSection);
  const [selectedSection, setSelectedSection] = useState<keyof typeof section>("main");
  const [isMenuPanelOpen, setIsMenuPanelOpen] = useState(false)

  const deviceMediaType = useMediaQuery()

  const onChangeSection = (key: keyof typeof section) => {
    setSelectedSection(key);
    setSection(key);
  };
  const openBB_Panel = () => setIsMenuPanelOpen(true)
  const closeBB_Panel = () => setIsMenuPanelOpen(false)

  const renderMenu = () => {
    return (
      <>
        <div className={classes.logo}>BotFlow</div>
        
        <ul className={classes.menu}>
          {(Object.keys(section) as (keyof typeof section)[]).map((key) => (
            <li
              key={key}
              className={selectedSection === key ? classes.active : ""}
              onClick={() => onChangeSection(key)}
            >
              <p>{section[key]}</p>
            </li>
          ))}
        </ul>
        
        <div className={classes.footer}>
          <div className={classes.userInfo}>
            <div className={classes.avatar}>👤</div>
            <div>
              <div className={classes.userName}>User</div>
              <div className={classes.userRole}>Online</div>
            </div>
          </div>
          <div className={classes.version}>v1.0.0</div>
        </div>      
      </>
    )
  }
  const renderDefaultPanel = () => {
    return (
      <aside className={classes.NavPanel}>
        <div className={classes.wrapper}>
          {renderMenu()}
        </div>
      </aside>
    )
  }
  const renderBurgerButtonPanel = () => {
    return (
      <>
        <div className={`${classes.NavPanelBlocker} ${isMenuPanelOpen ? classes.open : classes.close}`} onClick={closeBB_Panel}/>
        <aside className={`${classes.NavPanel} ${classes.BB_element} ${isMenuPanelOpen ? classes.open : classes.close}`}>
          <div className={`${classes.wrapper} ${classes.BB_element}`}>
            {renderMenu()}
          </div>
        </aside>
        <BurgerButton isOpen={isMenuPanelOpen} onOpen={openBB_Panel} onClose={closeBB_Panel}/>
      </>
    )
  }

  return (
    <>
      {(deviceMediaType === "laptop_L" || deviceMediaType === "laptop") ? renderDefaultPanel() : renderBurgerButtonPanel()}
    </>
  );
};