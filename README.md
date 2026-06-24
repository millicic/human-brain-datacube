# Human Brain Datacube Viewer

A prototype system for storing, querying, visualising, and analysing multidimensional brain imaging data, developed as part of the bachelor thesis **"Human Brain Datacubes: Efficient Storage, Querying, and Interactive Visualization of Large-Scale Neuroimaging Data"** at Constructor University.

The system combines:
- Structural MRI data and the CerebrA brain atlas
- Rasdaman array database backend
- PHP backend query service
- TypeScript/Vite frontend viewer
- Python command-line analytical query tools

---

## Project Structure
human-brain-datacube/

├── braincube_ts_viewer/        TypeScript + Vite frontend viewer

│   └── src/

│       ├── main.ts             Main frontend logic

│       ├── frontend_config.ts  Frontend configuration

│       └── style.css           Viewer styling

├── config/

│   ├── python_config.py        Python paths and settings

│   └── bash_config.sh          Bash paths and service settings

├── data/                       NetCDF datasets and atlas label CSV

├── scripts/

│   ├── organ_statistics.py     Command-line analytical query

│   └── run_all_atlas_chunks.sh Atlas chunk import script

├── docs/

│   ├── services.md             Service description

│   └── deployment.md           Deployment notes

├── label_lookup.php            Backend voxel lookup service

└── README.md
---

## System Requirements

- Ubuntu 24.04 LTS
- Python 3.10+
- Node.js 20+
- npm
- PHP
- Rasdaman array database

Verify installed versions:
```bash
python3 --version
node --version
npm --version
php --version
```

---

## Installation

Clone the repository:
```bash
git clone https://github.com/millicic/human-brain-datacube
cd human-brain-datacube
```

Install Python dependencies:
```bash
pip install numpy netCDF4 pandas
```

Install frontend dependencies:
```bash
cd braincube_ts_viewer
npm install
```

---

## Configuration

Before running the system on a new machine, update the following configuration files.

### Frontend
**File:** `braincube_ts_viewer/src/frontend_config.ts`

Contains the API base URL, image output path, and volume dimensions. Update `API_BASE_URL` when deploying the backend on a different server.

### Python
**File:** `config/python_config.py`

Contains dataset paths used by Python scripts. Update if the project is moved to a different directory or server.

### Bash
**File:** `config/bash_config.sh`

Contains directory and service settings used by shell scripts. Update `PROJECT_ROOT` after moving the project.

---

## Running the Frontend Viewer

```bash
cd braincube_ts_viewer
npm run dev -- --host 0.0.0.0 --port 5173
```

Open in browser:

http://localhost:5173

or

http://<server-ip>:5173

---

## Backend Lookup Service

The frontend communicates with `label_lookup.php`, which receives voxel coordinates and returns the atlas label, anatomical region name, and MRI intensity value.

Example endpoint:
/label_lookup.php?x=181&y=225&z=137&format=json
---

## Rasdaman Service

The system requires rasdaman to be running.

```bash
# Check status
systemctl status rasdaman.service

# Start
sudo systemctl start rasdaman.service

# Restart
sudo systemctl restart rasdaman.service
```

---
## Datasets

The project uses two publicly available datasets:

- Structural MRI volume
- CerebrA anatomical brain atlas

The CerebrA atlas provides anatomical labels for brain structures and is aligned with the MRI volume for voxel-wise lookup and region-level analysis.

## Analytical Query

Run region-level MRI statistics from the command line:

```bash
PYTHONPATH=. python3 scripts/organ_statistics.py --region Hippocampus
```

The script finds the CerebrA atlas label for the selected region, loads the atlas and MRI datacubes, creates a voxel mask for the region, and computes the following statistics:

- Voxel count
- Mean MRI intensity
- Minimum MRI intensity
- Maximum MRI intensity
- Standard deviation

Example output:
Region: Hippocampus

Atlas label: 53

Loading atlas and MRI datacubes...
Analytical region statistics
Voxel count:              15384

Mean MRI intensity:       55.6341

Minimum MRI intensity:    24.0962

Maximum MRI intensity:    71.1787

Standard deviation:        7.9861
---

## Viewer Features

- Axial, coronal, and sagittal slice navigation
- Three orthogonal view mode (all views simultaneously)
- Atlas overlay with adjustable opacity
- MRI-only and atlas-only view modes
- Click-based voxel lookup (region name + MRI intensity)
- Coordinate jump to any voxel
- Zoom controls

---

## Browser Compatibility

Tested and recommended browsers:
- Google Chrome
- Mozilla Firefox
- Microsoft Edge

---

## Deployment Checklist

1. Install Python, Node.js, npm, PHP, and Rasdaman
2. Copy the required NetCDF data files to `data/`
3. Update `config/python_config.py`
4. Update `config/bash_config.sh`
5. Update `braincube_ts_viewer/src/frontend_config.ts`
6. Verify rasdaman is running: `systemctl status rasdaman.service`
7. Install frontend dependencies: `npm install`
8. Start the frontend: `npm run dev -- --host 0.0.0.0 --port 5173`
9. Test voxel lookup in the browser
10. Run the analytical query from the command line

---

## .gitignore Recommendations
*.log

*.nc

node_modules/

queries/

braincube_ts_viewer/dist/
---

## License

This repository is provided for academic and research purposes.

## Author

Milica Tadić
**Human Brain Datacubes: Efficient Storage, Querying, and Interactive Visualization of Large-Scale Neuroimaging Data**
Bachelor Thesis — Constructor University
