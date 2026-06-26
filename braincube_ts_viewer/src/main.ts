import "./style.css";
import { FRONTEND_CONFIG } from "./frontend_config"; // ← added import

// Union type for the three anatomical viewing planes
type ViewName = "axial" | "coronal" | "sagittal";

// VIEWS is injected at build time (e.g. via vite-plugin-inject or similar)
// and maps each view name to an array of available slice indices
declare const VIEWS: Record<ViewName, number[]>;

const app = document.querySelector<HTMLDivElement>("#app")!;

// ── UI scaffold ──────────────────────────────────────────────────────────────
// Inject the full viewer layout into #app:
//   • sidebar  – navigation controls, coordinate jump, layer toggles, info panel
//   • main     – stacked MRI + atlas <img> layers with crosshair overlay
app.innerHTML = `
  <div class="layout">
    <aside class="sidebar">
      <h1>BrainCube Viewer</h1>

      <section>
        <h2>Navigation</h2>
        <!-- Switches between axial / coronal / sagittal planes -->
        <label>View</label>
        <select id="viewSelect">
          <option value="axial">Axial</option>
          <option value="coronal">Coronal</option>
          <option value="sagittal">Sagittal</option>
        </select>
        <!-- Populated dynamically by fillSlices() based on the chosen view -->
        <label>Slice</label>
        <select id="sliceSelect"></select>
      </section>

      <section>
        <h2>Coordinate Jump</h2>
        <!-- Raw voxel coordinates; handled by the jumpButton click listener -->
        <div class="coord-grid">
          <input id="jumpX" type="number" placeholder="X" />
          <input id="jumpY" type="number" placeholder="Y" />
          <input id="jumpZ" type="number" placeholder="Z" />
        </div>
        <button id="jumpButton">Go to coordinate</button>
      </section>

      <section>
        <h2>Layers</h2>
        <!-- Toggle visibility of each image layer independently -->
        <label><input id="mriToggle"   type="checkbox" checked /> MRI</label>
        <label><input id="atlasToggle" type="checkbox" checked /> Atlas</label>
        <!-- Controls CSS opacity on the atlas overlay layer -->
        <label>Atlas opacity</label>
        <input id="opacitySlider" type="range" min="0" max="1" step="0.05" value="0.5" />
      </section>

      <section>
        <h2>Viewer Controls</h2>
        <!-- Discrete zoom buttons; current level shown between them -->
        <div class="zoom-row">
          <button id="zoomOutButton">−</button>
          <strong id="zoomInfo">Zoom 2.2×</strong>
          <button id="zoomInButton">+</button>
        </div>
        <button id="resetViewButton">Reset View</button>
      </section>

      <section>
        <h2>Selected Point</h2>
        <!-- Updated after a click/query on the viewer canvas -->
        <p><span>Voxel</span> <strong id="voxelInfo">Not selected</strong></p>
        <p><span>Label</span> <strong id="labelInfo">Not queried</strong></p>
        <p><span>Region</span><strong id="regionInfo">Not queried</strong></p>
        <p><span>MRI</span>   <strong id="mriInfo">Not queried</strong></p>
      </section>

      <section>
        <h2>Controls</h2>
        <!-- Reference cheatsheet; purely informational -->
        <p><span>Scroll</span>      <strong>Change slice</strong></p>
        <p><span>Ctrl + scroll</span><strong>Zoom</strong></p>
        <p><span>Drag</span>        <strong>Pan</strong></p>
        <p><span>Double click</span><strong>Reset</strong></p>
      </section>
    </aside>

    <main class="viewer-area">
      <div class="viewer" id="viewer">
        <!-- Two absolutely-positioned layers; atlas sits on top of MRI -->
        <img id="mriImage"   class="layer base"    />
        <img id="atlasImage" class="layer overlay" />
        <!-- SVG/CSS crosshair centred on the last-clicked voxel -->
        <div id="crosshair"></div>
        <!-- Floating text badge (zoom level, voxel coords, etc.) -->
        <div id="overlayInfo" class="overlay-info">No voxel selected</div>
      </div>
      <!-- Shows "View: axial | Slice: 189" style status text below the viewer -->
      <div id="sliceInfo" class="slice-info"></div>
    </main>
  </div>
`;

// ── DOM references ────────────────────────────────────────────────────────────
const overlayInfo  = document.getElementById("overlayInfo")!;
const viewSelect   = document.getElementById("viewSelect")  as HTMLSelectElement;
const sliceSelect  = document.getElementById("sliceSelect") as HTMLSelectElement;

const mriImage   = document.getElementById("mriImage")   as HTMLImageElement;
const atlasImage = document.getElementById("atlasImage") as HTMLImageElement;
const viewer     = document.getElementById("viewer")     as HTMLDivElement;
const crosshair  = document.getElementById("crosshair")  as HTMLDivElement;

// Sidebar info fields updated on voxel click
const voxelInfo  = document.getElementById("voxelInfo")!;
const labelInfo  = document.getElementById("labelInfo")!;
const regionInfo = document.getElementById("regionInfo")!;
const mriInfo    = document.getElementById("mriInfo")!;
const sliceInfo  = document.getElementById("sliceInfo")!;

// Coordinate-jump inputs
const jumpX      = document.getElementById("jumpX")      as HTMLInputElement;
const jumpY      = document.getElementById("jumpY")      as HTMLInputElement;
const jumpZ      = document.getElementById("jumpZ")      as HTMLInputElement;
const jumpButton = document.getElementById("jumpButton") as HTMLButtonElement;

// Layer controls
const mriToggle     = document.getElementById("mriToggle")     as HTMLInputElement;
const atlasToggle   = document.getElementById("atlasToggle")   as HTMLInputElement;
const opacitySlider = document.getElementById("opacitySlider") as HTMLInputElement;

// Zoom controls
const zoomOutButton   = document.getElementById("zoomOutButton")   as HTMLButtonElement;
const zoomInButton    = document.getElementById("zoomInButton")    as HTMLButtonElement;
const resetViewButton = document.getElementById("resetViewButton") as HTMLButtonElement;
const zoomInfo        = document.getElementById("zoomInfo")!;

// ── Volume dimensions (voxels) ────────────────────────────────────────────────
// Sourced from FRONTEND_CONFIG so they stay in sync with the backend config
const VOLUME_X = FRONTEND_CONFIG.VOLUME_DIMENSIONS.X; // ← was 394
const VOLUME_Y = FRONTEND_CONFIG.VOLUME_DIMENSIONS.Y; // ← was 466
const VOLUME_Z = FRONTEND_CONFIG.VOLUME_DIMENSIONS.Z; // ← was 378

// ── Viewer state ──────────────────────────────────────────────────────────────
let zoomLevel = 1;   // current scale factor applied to both image layers
let panX = 0;        // horizontal pan offset in pixels
let panY = 0;        // vertical pan offset in pixels
let isPanning = false;  // true while the user holds the mouse button down
let lastMouseX = 0;     // previous frame mouse position, used to compute pan delta
let lastMouseY = 0;

// ── Viewer transform ──────────────────────────────────────────────────────────

/**
 * Applies the current zoomLevel to both image layers and updates
 * the zoom badge in the sidebar and overlay.
 */
function updateViewerTransform() {
  // Sync the floating overlay badge text if it already mentions a zoom value
  if (overlayInfo) {
    overlayInfo.textContent = overlayInfo.textContent.replace(
      /zoom [0-9.]+×/,
      `zoom ${zoomLevel.toFixed(1)}×`
    );
  }

  const transform = `scale(${zoomLevel})`;

  mriImage.style.transform   = transform;
  atlasImage.style.transform = transform;

  // Scale from the centre so the brain stays centred when zooming
  mriImage.style.transformOrigin   = "center center";
  atlasImage.style.transformOrigin = "center center";

  // Update the sidebar zoom label
  zoomInfo.textContent = `Zoom ${zoomLevel.toFixed(1)}×`;
}

/**
 * Resets zoom to the default level (1.3×) and re-applies the transform.
 * Called by the "Reset View" button and on double-click.
 */
function resetViewerTransform() {
  zoomLevel = 1.3;
  updateViewerTransform();
}

// ── Slice population ──────────────────────────────────────────────────────────

/**
 * Rebuilds the slice <select> dropdown for the currently chosen view.
 * VIEWS[viewName] is an array of valid slice indices for that plane,
 * e.g. [0, 1, 2, … 377] for the axial/Z axis of a 378-slice volume.
 */
function fillSlices() {
  sliceSelect.innerHTML = ""; // clear previous options

  VIEWS[viewSelect.value as ViewName].forEach((i) => {
    const option = document.createElement("option");
    option.value       = String(i);
    option.textContent = String(i);
    sliceSelect.appendChild(option);
  });
}
