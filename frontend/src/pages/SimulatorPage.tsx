import { useState } from "react";
import DraftSimulator from "@/components/DraftSimulator";
import Layout from "@/components/Layout";
import MapSelection from "@/components/MapSelection";
import type { GameMap } from "@/lib/maps";

const SimulatorPage = () => {
  const [map, setMap] = useState<GameMap | null>(null);

  return (
    <Layout view={map?.name ?? "maps"}>
      <div className="mx-auto h-full w-full max-w-7xl px-4 py-4">
        {map ? (
          <DraftSimulator map={map} onChangeMap={() => setMap(null)} />
        ) : (
          <MapSelection onSelect={setMap} />
        )}
      </div>
    </Layout>
  );
};

export default SimulatorPage;
