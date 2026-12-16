"use client";
import { createContext, useContext } from "react";

export const BootContext = createContext({
  booted: true,
  watchIntro: () => {},
});
export const useBoot = () => useContext(BootContext);
