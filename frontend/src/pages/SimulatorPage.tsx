import { useState } from "react";
import DraftSimulator from "@/components/DraftSimulator";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MapSelection from "@/components/MapSelection";
import type { GameMap } from "@/lib/maps";

const SimulatorPage = () => {
  const [map, setMap] = useState<GameMap | null>(null);

  const changeMap = (next: GameMap | null) => {
    setMap(next);
    window.scrollTo(0, 0);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 py-4">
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
