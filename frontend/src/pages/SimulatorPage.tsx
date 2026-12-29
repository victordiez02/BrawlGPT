import { useState } from "react";
import DraftSimulator from "@/components/DraftSimulator";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MapSelection from "@/components/MapSelection";
import Toolbar from "@/components/Toolbar";
import type { GameMap } from "@/lib/maps";

const SimulatorPage = () => {
  const [map, setMap] = useState<GameMap | null>(null);

  const changeMap = (next: GameMap | null) => {
    setMap(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell min-h-screen">
      <Header />
      <Toolbar showHelp />
      <main className="container mx-auto">
        {map ? (
          <DraftSimulator map={map} onChangeMap={() => changeMap(null)} />
        ) : (
          <MapSelection onSelect={changeMap} />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default SimulatorPage;
