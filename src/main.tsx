import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import CoastalPortfolio from "./CoastalPortfolio";
import "./styles.css";
import "./v2.css";
import "./v3.css";
import "./journey.css";
import "./fallback.css";

const AssetInspector = import.meta.env.DEV ? React.lazy(() => import("./assets/AssetInspector")) : null;
const inspectionRoute = import.meta.env.DEV && new URLSearchParams(window.location.search).get("view") === "assets";
const RoadPrototype = import.meta.env.DEV ? React.lazy(() => import("./App")) : null;
const roadRoute = import.meta.env.DEV && new URLSearchParams(window.location.search).get("view") === "road";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {inspectionRoute && AssetInspector ? <Suspense fallback={<p>Opening asset inspector…</p>}><AssetInspector /></Suspense> : roadRoute && RoadPrototype ? <Suspense fallback={<p>Opening road prototype…</p>}><RoadPrototype /></Suspense> : <CoastalPortfolio />}
  </React.StrictMode>,
);
