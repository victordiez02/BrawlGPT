import { useState } from "react";
import DraftSimulator from "@/components/DraftSimulator";
import Layout from "@/components/Layout";
import MapSelection from "@/components/MapSelection";
import type { GameMap } from "@/lib/maps";

const SimulatorPage = () => {
  const [map, setMap] = useState<GameMap | null>(null);
  const [lastMap, setLastMap] = useState<GameMap>();

  const selectMap = (next: GameMap) => {
    setMap(next);
    setLastMap(next);
  };

  return (
    <Layout view={map?.name ?? "maps"}>
      <div className="mx-auto h-full w-full max-w-[120rem] p-3">
        {map ? (
          <DraftSimulator map={map} onChangeMap={() => setMap(null)} />
        ) : (
          <MapSelection initialMode={lastMap?.mode} onSelect={selectMap} />
        )}
      </div>
    </Layout>
  );
};

export default SimulatorPage;
