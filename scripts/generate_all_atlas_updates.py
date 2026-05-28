from netCDF4 import Dataset
import numpy as np
import os

FILE = "data/cerebra_atlas_with_coords.nc"
VAR = "atlas"

CHUNK_X = 32
CHUNK_Y = 32
CHUNK_Z = 32

OUT_DIR = "queries/atlas/all_chunks"
os.makedirs(OUT_DIR, exist_ok=True)

nc = Dataset(FILE)
data = nc.variables[VAR]
sx, sy, sz = data.shape

chunk_id = 0
nonzero_chunk_count = 0
total_update_statements = 0

for x0 in range(0, sx, CHUNK_X):
    x1 = min(x0 + CHUNK_X, sx)
    for y0 in range(0, sy, CHUNK_Y):
        y1 = min(y0 + CHUNK_Y, sy)
        for z0 in range(0, sz, CHUNK_Z):
            z1 = min(z0 + CHUNK_Z, sz)

            chunk = data[x0:x1, y0:y1, z0:z1]
            coords = np.argwhere(chunk != 0)

            if len(coords) == 0:
                chunk_id += 1
                continue

            out_file = os.path.join(OUT_DIR, f"chunk_{chunk_id:04d}.rasql")

            with open(out_file, "w") as f:
                for c in coords:
                    i, j, k = c
                    ax = x0 + i
                    ay = y0 + j
                    az = z0 + k
                    value = int(chunk[i, j, k])

                    q = (
                        f"update atlas_test as a "
                        f"set a[{ax}:{ax},{ay}:{ay},{az}:{az}] "
                        f"assign marray x in [{ax}:{ax},{ay}:{ay},{az}:{az}] values {value}c"
                    )
                    f.write(q + "\n")
                    total_update_statements += 1

            print(
                f"wrote {out_file} "
                f"(chunk {chunk_id:04d}, nonzero voxels={len(coords)})"
            )

            nonzero_chunk_count += 1
            chunk_id += 1

print()
print("Finished.")
print("Total nonzero chunks:", nonzero_chunk_count)
print("Total update statements:", total_update_statements)
