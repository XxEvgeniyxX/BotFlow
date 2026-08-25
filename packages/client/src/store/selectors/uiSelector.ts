import { useStore } from "../Storage";

export const useSection = () => useStore((state) => state.activeSection);
export const useServerStatus = () => useStore((state) => state.serverStatus);