import { lazy, ReactNode, Suspense } from "react";

import { AccountProvider } from "@/contexts";
import { useSection } from "@/hooks";
import { ClientTypes as CT } from "@/Types/ClientTypes";

import { MainPage } from "../Chapters/__index";
import { Skeleton } from "../ui/Skeleton";

import classes from "./_WorkSpace.module.scss";

const SectionAccounts = lazy(() => import("@/components/Chapters/Accounts/SectionAccounts").then(module => ({
    default: module.SectionAccounts 
  })))
const BotConstructor = lazy(() => import("@/components/Chapters/Management/BotConstructor").then(module => ({
    default: module.BotConstructor  
  })))

const sections: Record<keyof CT.AppSections, ReactNode> = {
  control: <Suspense fallback={<Skeleton type="SIMPLE_ELEMENT" className={classes.BotConstructorSkeleton}/>}><BotConstructor /></Suspense>,
  accounts: <AccountProvider>
              <Suspense fallback={<Skeleton type="SIMPLE_ELEMENT" className={classes.AccountsSkeleton}/>}>
                <SectionAccounts />
              </Suspense>
            </AccountProvider>,
  main: <MainPage />
};

export const WorkSpace = () => {
  const {activeSection} = useSection();

  return (
    <div className={classes.WorkSpace}>
      {sections[activeSection]}
    </div>
  )
  
};
