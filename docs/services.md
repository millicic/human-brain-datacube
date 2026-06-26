# BrainCube Services

## Overview

This document describes the services used by the Human Brain Datacube Viewer and where their configuration is defined.

---

## 1. rasdaman Service

### Service Name

rasdaman.service

### Purpose

The rasdaman service stores and queries the MRI and CerebrA brain atlas datacubes.

It executes RasQL queries used by:

- label_lookup.php
- organ_statistics.py
- atlas import scripts
- MRI import scripts

### Check Service Status

systemctl status rasdaman.service

### Start Service

sudo systemctl start rasdaman.service

### Restart Service

sudo systemctl restart rasdaman.service

### Stop Service

sudo systemctl stop rasdaman.service

---

## 2. PHP Backend Service

### Main File

label_lookup.php

### Purpose

The PHP backend receives voxel coordinates from the frontend viewer, retrieves MRI intensity and atlas labels from rasdaman, maps labels to anatomical region names, and returns the result as JSON.

### Endpoint Format

/label_lookup.php?x=<x>&y=<y>&z=<z>&format=json

### Example Request

/label_lookup.php?x=181&y=225&z=137&format=json

### Returned Information

- Atlas label
- Anatomical region name
- MRI intensity

---

## 3. Frontend Service

### Directory

braincube_ts_viewer/

### Purpose

The frontend provides:

- Axial view
- Coronal view
- Sagittal view
- Three orthogonal view mode
- Atlas overlay
- MRI visualization
- Coordinate jump
- Zoom controls
- Voxel information lookup

### Development Server

cd braincube_ts_viewer

npm install

npm run dev -- --host 0.0.0.0 --port 5173

### Default URL

http://<server-ip>:5173

---

## 4. Analytical Query Service

### Script

scripts/organ_statistics.py

### Purpose

Provides analytical statistics for selected anatomical brain regions.

### Example

PYTHONPATH=. python3 scripts/organ_statistics.py --region Hippocampus

### Reported Statistics

- Voxel count
- Mean MRI intensity
- Minimum MRI intensity
- Maximum MRI intensity
- Standard deviation

### Example Output

Region: Hippocampus

Atlas label: 53

Voxel count: 15384

Mean MRI intensity: 55.6341

Minimum MRI intensity: 24.0962

Maximum MRI intensity: 71.1787

Standard deviation: 7.9861

---

## 5. Configuration Files

### Frontend Configuration

Location:

braincube_ts_viewer/src/frontend_config.ts

Contains:

- API base URL
- MRI image path
- Atlas image path
- Volume dimensions

### Python Configuration

Location:

config/python_config.py

Contains:

- MRI dataset path
- Atlas dataset path
- CerebrA label mapping path

### Bash Configuration

Location:

config/bash_config.sh

Contains:

- Project root directory
- Data directory
- Query directory
- Script directory
- rasdaman service name

---

## Deployment Checklist

Before deployment:

1. Verify rasdaman.service is running.
2. Verify NetCDF file locations.
3. Verify API base URL.
4. Verify frontend configuration.
5. Verify Python configuration.
6. Verify Bash configuration.
7. Test in Chrome.
8. Test in Firefox.
9. Test in Edge.
10. Verify analytical query functionality.
