from netCDF4 import Dataset
import numpy as np

FILE = "data/cerebra_atlas_with_coords.nc"
VAR = "atlas"

# chunk 0231 boundaries
x0, x1 = 32, 64
y0, y1 = 128, 160
z0, z1 = 96, 128

nc = Dataset(FILE)
data = nc.variables[VAR]
chunk = data[x0:x1, y0:y1, z0:z1]

coords = np.argwhere(chunk != 0)

out_file = "queries/atlas/chunk_0231_updates.rasql"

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

print(f"Wrote {len(coords)} update statements to {out_file}")
