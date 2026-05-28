from netCDF4 import Dataset
import numpy as np
import os

FILE = "data/brain_mri_with_coords.nc"
VAR = "brain"

CHUNK = 16
OUT_DIR = "queries/mri_chunks"
os.makedirs(OUT_DIR, exist_ok=True)

nc = Dataset(FILE)
data = nc.variables[VAR]

sx, sy, sz = data.shape

chunk_id = 0

for x0 in range(0, sx, CHUNK):
    x1 = min(x0 + CHUNK - 1, sx - 1)
    for y0 in range(0, sy, CHUNK):
        y1 = min(y0 + CHUNK - 1, sy - 1)
        for z0 in range(0, sz, CHUNK):
            z1 = min(z0 + CHUNK - 1, sz - 1)

            chunk = data[x0:x1+1, y0:y1+1, z0:z1+1]

            # flatten values
            flat = chunk.flatten()

            # convert to RasQL format
            values_str = " ".join(str(float(v)) + "f" for v in flat)

            query = f"""
update mri_test as m
set m[{x0}:{x1},{y0}:{y1},{z0}:{z1}]
assign marray x in [{x0}:{x1},{y0}:{y1},{z0}:{z1}] values {values_str}
"""

            out_file = f"{OUT_DIR}/chunk_{chunk_id:04d}.rasql"
            with open(out_file, "w") as f:
                f.write(query.strip())

            print(f"Wrote {out_file}")
            chunk_id += 1

print("Done.")
