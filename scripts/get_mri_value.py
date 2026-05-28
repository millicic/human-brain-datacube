#!/usr/bin/env python3
import sys
from netCDF4 import Dataset

if len(sys.argv) != 4:
    print("null")
    sys.exit(1)

x = int(sys.argv[1])
y = int(sys.argv[2])
z = int(sys.argv[3])

nc = Dataset("/home/mitadic/braincube_manual_import/data/brain_mri_with_coords.nc")
brain = nc.variables["brain"]

try:
    value = float(brain[x, y, z])
    print(value)
except Exception:
    print("null")
