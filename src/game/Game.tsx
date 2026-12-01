import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { useGame } from "./store";
import Scene from "./scene/Scene";
import { Hud, MayorBubble } from "./ui/Hud";
import { MissionPlay } from "./ui/MissionPlay";
import { CityMap, Complete, Explore, HowTo, Intro, Loading, Menu, Settings, Victory } from "./ui/Screens";

export default function Game() {
  const screen = useGame((s) => s.screen);
  useEffect(() => {
    // A reload mid-mission resumes on the city map with saved progress.
    const s = useGame.getState();
    if (s.screen !== "loading") s.go("loading");
  }, []);
  const showHud = ["city", "mission", "complete", "victory", "explore"].includes(screen);
  return (
    <main className="fixed inset-0 overflow-hidden bg-background font-sans text-foreground select-none">
      <Scene />
      {showHud && <Hud />}
      {screen !== "loading" && screen !== "menu" && screen !== "how" && screen !== "settings" && screen !== "intro" && screen !== "complete" && screen !== "victory" && <MayorBubble />}
      <AnimatePresence mode="wait">
        {screen === "loading" && <Loading key="loading" />}
        {screen === "menu" && <Menu key="menu" />}
        {screen === "how" && <HowTo key="how" />}
        {screen === "settings" && <Settings key="settings" />}
        {screen === "intro" && <Intro key="intro" />}
        {screen === "city" && <CityMap key="city" />}
        {screen === "mission" && <MissionPlay key="mission" />}
        {screen === "complete" && <Complete key="complete" />}
        {screen === "victory" && <Victory key="victory" />}
        {screen === "explore" && <Explore key="explore" />}
      </AnimatePresence>
    </main>
  );
}
