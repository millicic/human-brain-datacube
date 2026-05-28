import "./style.css";

type ViewName = "axial" | "coronal" | "sagittal";

declare const VIEWS: Record<ViewName, number[]>;

const app = document.querySelector<HTMLDivElement>("#app")!;

app.innerHTML = `
  <div class="layout">
    <aside class="sidebar">
      <h1>BrainCube Viewer</h1>

      <section>
        <h2>Navigation</h2>

        <label>View</label>
        <select id="viewSelect">
          <option value="axial">Axial</option>
          <option value="coronal">Coronal</option>
          <option value="sagittal">Sagittal</option>
        </select>

        <label>Slice</label>
        <select id="sliceSelect"></select>
      </section>

      <section>
        <h2>Coordinate Jump</h2>
        <div class="coord-grid">
          <input id="jumpX" type="number" placeholder="X" />
          <input id="jumpY" type="number" placeholder="Y" />
          <input id="jumpZ" type="number" placeholder="Z" />
        </div>
        <button id="jumpButton">Go to coordinate</button>
      </section>

      <section>
        <h2>Layers</h2>
        <label><input id="mriToggle" type="checkbox" checked /> MRI</label>
        <label><input id="atlasToggle" type="checkbox" checked /> Atlas</label>

        <label>Atlas opacity</label>
        <input id="opacitySlider" type="range" min="0" max="1" step="0.05" value="0.5" />
      </section>
      <section>
        <h2>Viewer Controls</h2>
        <div class="zoom-row">
          <button id="zoomOutButton">−</button>
          <strong id="zoomInfo">Zoom 2.2×</strong>
          <button id="zoomInButton">+</button>
        </div>
        <button id="resetViewButton">Reset View</button>
      </section>


      <section>
        <h2>Selected Point</h2>
        <p><span>Voxel</span><strong id="voxelInfo">Not selected</strong></p>
        <p><span>Label</span><strong id="labelInfo">Not queried</strong></p>
        <p><span>Region</span><strong id="regionInfo">Not queried</strong></p>
        <p><span>MRI</span><strong id="mriInfo">Not queried</strong></p>
      </section>

      <section>
        <h2>Controls</h2>
        <p><span>Scroll</span><strong>Change slice</strong></p>
        <p><span>Ctrl + scroll</span><strong>Zoom</strong></p>
        <p><span>Drag</span><strong>Pan</strong></p>
        <p><span>Double click</span><strong>Reset</strong></p>
      </section>
    </aside>

    <main class="viewer-area">
<div class="viewer" id="viewer">
  <img id="mriImage" class="layer base" />
  <img id="atlasImage" class="layer overlay" />
  <div id="crosshair"></div>
  <div id="overlayInfo" class="overlay-info">No voxel selected</div>
</div>
      <div id="sliceInfo" class="slice-info"></div>
    </main>
  </div>
`;

const overlayInfo = document.getElementById("overlayInfo")!;
const viewSelect = document.getElementById("viewSelect") as HTMLSelectElement;
const sliceSelect = document.getElementById("sliceSelect") as HTMLSelectElement;

const mriImage = document.getElementById("mriImage") as HTMLImageElement;
const atlasImage = document.getElementById("atlasImage") as HTMLImageElement;
const viewer = document.getElementById("viewer") as HTMLDivElement;
const crosshair = document.getElementById("crosshair") as HTMLDivElement;

const voxelInfo = document.getElementById("voxelInfo")!;
const labelInfo = document.getElementById("labelInfo")!;
const regionInfo = document.getElementById("regionInfo")!;
const mriInfo = document.getElementById("mriInfo")!;
const sliceInfo = document.getElementById("sliceInfo")!;

const jumpX = document.getElementById("jumpX") as HTMLInputElement;
const jumpY = document.getElementById("jumpY") as HTMLInputElement;
const jumpZ = document.getElementById("jumpZ") as HTMLInputElement;
const jumpButton = document.getElementById("jumpButton") as HTMLButtonElement;

const mriToggle = document.getElementById("mriToggle") as HTMLInputElement;
const atlasToggle = document.getElementById("atlasToggle") as HTMLInputElement;
const opacitySlider = document.getElementById("opacitySlider") as HTMLInputElement;
const zoomOutButton = document.getElementById("zoomOutButton") as HTMLButtonElement;
const zoomInButton = document.getElementById("zoomInButton") as HTMLButtonElement;
const resetViewButton = document.getElementById("resetViewButton") as HTMLButtonElement;
const zoomInfo = document.getElementById("zoomInfo")!;

const VOLUME_X = 394;
const VOLUME_Y = 466;
const VOLUME_Z = 378;

let zoomLevel = 1.3;
let panX = 0;
let panY = 0;
let isPanning = false;
let lastMouseX = 0;
let lastMouseY = 0;

function updateViewerTransform() {

  if (overlayInfo) {
    overlayInfo.textContent =
      overlayInfo.textContent.replace(
        /zoom [0-9.]+×/,
        `zoom ${zoomLevel.toFixed(1)}×`
      );
  }

  const transform = `scale(${zoomLevel})`;

  mriImage.style.transform = transform;
  atlasImage.style.transform = transform;

  // keep zoom centered
  mriImage.style.transformOrigin = "center center";
  atlasImage.style.transformOrigin = "center center";

  zoomInfo.textContent = `Zoom ${zoomLevel.toFixed(1)}×`;
}

function resetViewerTransform() {
  zoomLevel = 1.3;
  updateViewerTransform();
}
function fillSlices() {
  sliceSelect.innerHTML = "";

  VIEWS[viewSelect.value as ViewName].forEach((i) => {
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent = String(i);
    sliceSelect.appendChild(option);
  });
}

function setSlice(index: number | string) {
  const view = viewSelect.value as ViewName;
  const padded = String(index).padStart(3, "0");

  mriImage.src = `/output/mri/${view}_${padded}.png`;
  atlasImage.src = `/output/atlas/${view}_${padded}.png`;

  sliceInfo.textContent = `${view.toUpperCase()} slice ${index}`;
}

async function queryPoint(x: number, y: number, z: number) {
  const url = `http://37.27.183.229/label_lookup.php?x=${x}&y=${y}&z=${z}&format=json`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    voxelInfo.textContent = `(${x}, ${y}, ${z})`;
    labelInfo.textContent = data.label ?? "No result";
    regionInfo.textContent = data.region ?? "No result";
    mriInfo.textContent = data.mri ?? "No result";
overlayInfo.textContent =
  `${viewSelect.value.toUpperCase()} | voxel (${x}, ${y}, ${z}) | zoom ${zoomLevel.toFixed(1)}×`; 
 } catch (error) {
    voxelInfo.textContent = `(${x}, ${y}, ${z})`;
    labelInfo.textContent = "Error";
    regionInfo.textContent = "Error";
    mriInfo.textContent = "Error";
    console.error(error);
  }
}

function clickToVoxel(event: MouseEvent) {
  if (isPanning) return;

  const rect = mriImage.getBoundingClientRect();
  const viewerRect = viewer.getBoundingClientRect();

  const clickX = event.clientX - rect.left;
  const clickY = event.clientY - rect.top;

  if (clickX < 0 || clickY < 0 || clickX > rect.width || clickY > rect.height) {
    return;
  }

  const normX = clickX / rect.width;
  const normY = clickY / rect.height;

  const view = viewSelect.value as ViewName;
  const slice = Number(sliceSelect.value);

  let x = 0;
  let y = 0;
  let z = 0;

  if (view === "axial") {
    x = Math.floor(normX * (VOLUME_X - 1));
    y = Math.floor((1 - normY) * (VOLUME_Y - 1));
    z = slice;
  } else if (view === "coronal") {
    x = Math.floor(normX * (VOLUME_X - 1));
    y = slice;
    z = Math.floor((1 - normY) * (VOLUME_Z - 1));
  } else {
    x = slice;
    y = Math.floor(normX * (VOLUME_Y - 1));
    z = Math.floor((1 - normY) * (VOLUME_Z - 1));
  }

  jumpX.value = String(x);
  jumpY.value = String(y);
  jumpZ.value = String(z);

  crosshair.style.display = "block";
  crosshair.style.left = `${event.clientX - viewerRect.left}px`;
  crosshair.style.top = `${event.clientY - viewerRect.top}px`;

  queryPoint(x, y, z);
}

function jumpToCoordinate() {
  const x = Number(jumpX.value);
  const y = Number(jumpY.value);
  const z = Number(jumpZ.value);

  if (
    Number.isNaN(x) ||
    Number.isNaN(y) ||
    Number.isNaN(z) ||
    x < 0 ||
    x >= VOLUME_X ||
    y < 0 ||
    y >= VOLUME_Y ||
    z < 0 ||
    z >= VOLUME_Z
  ) {
    alert(`Valid ranges:\nX: 0-${VOLUME_X - 1}\nY: 0-${VOLUME_Y - 1}\nZ: 0-${VOLUME_Z - 1}`);
    return;
  }

  const view = viewSelect.value as ViewName;
  const slice = view === "axial" ? z : view === "coronal" ? y : x;

  sliceSelect.value = String(slice);
  setSlice(slice);

  queryPoint(x, y, z);
}

function init() {
  fillSlices();
  sliceSelect.value = String(VIEWS.axial[0]);
  setSlice(sliceSelect.value);
  updateViewerTransform();
viewSelect.addEventListener("change", () => {
  const oldSlice = Number(sliceSelect.value);

  fillSlices();

  const slices = VIEWS[viewSelect.value as ViewName];
  const nearestSlice = slices.reduce((prev, curr) =>
    Math.abs(curr - oldSlice) < Math.abs(prev - oldSlice) ? curr : prev
  );

  sliceSelect.value = String(nearestSlice);
  setSlice(sliceSelect.value);
  updateViewerTransform();
});
  sliceSelect.addEventListener("change", () => {
    setSlice(sliceSelect.value);
  });

  viewer.addEventListener("click", clickToVoxel);

  viewer.addEventListener("wheel", (e) => {
    e.preventDefault();

    if (e.ctrlKey || e.metaKey) {
      const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
      zoomLevel = Math.min(6, Math.max(0.5, zoomLevel * zoomFactor));
      updateViewerTransform();
      return;
    }

    const current = Number(sliceSelect.value);
    const slices = VIEWS[viewSelect.value as ViewName];
    let index = slices.indexOf(current);

    if (e.deltaY > 0 && index < slices.length - 1) {
      index++;
    } else if (e.deltaY < 0 && index > 0) {
      index--;
    }

    const newSlice = slices[index];
    sliceSelect.value = String(newSlice);
    setSlice(newSlice);
  });

viewer.addEventListener("mousedown", () => {
  // Disable free dragging for demo stability
  isPanning = false;
});

//  window.addEventListener("mousemove", (e) => {
  //  if (!isPanning) return;

  //  panX += e.clientX - lastMouseX;
  //  panY += e.clientY - lastMouseY;

  //  lastMouseX = e.clientX;
  //  lastMouseY = e.clientY;

  //  updateViewerTransform();
 // });

  window.addEventListener("mouseup", () => {
    isPanning = false;
  });

  viewer.addEventListener("dblclick", () => {
    updateViewerTransform();
  });

zoomInButton.addEventListener("click", () => {
  zoomLevel = Math.min(6, zoomLevel * 1.2);
  updateViewerTransform();
});

zoomOutButton.addEventListener("click", () => {
  zoomLevel = Math.max(0.5, zoomLevel / 1.2);
  updateViewerTransform();
});

resetViewButton.addEventListener("click", () => {
  resetViewerTransform();
});
  jumpButton.addEventListener("click", jumpToCoordinate);


  mriToggle.addEventListener("change", () => {
    mriImage.style.display = mriToggle.checked ? "block" : "none";
  });

  atlasToggle.addEventListener("change", () => {
    atlasImage.style.display = atlasToggle.checked ? "block" : "none";
  });

  opacitySlider.addEventListener("input", () => {
    atlasImage.style.opacity = opacitySlider.value;
  });
}

init();
