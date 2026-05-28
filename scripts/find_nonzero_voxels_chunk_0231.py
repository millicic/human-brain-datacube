from netCDF4 import Dataset
import numpy as np

FILE = "data/cerebra_atlas_with_coords.nc"
VAR = "atlas"

# chunk 0231
x0, x1 = 32, 64
y0, y1 = 128, 160
z0, z1 = 96, 128

nc = Dataset(FILE)
data = nc.variables[VAR]

chunk = data[x0:x1, y0:y1, z0:z1]
coords = np.argwhere(chunk != 0)

print("Nonzero voxel count in chunk:", len(coords))
print()

for c in coords[:20]:
    i, j, k = c
    ax = x0 + i
    ay = y0 + j
    az = z0 + k
    value = int(chunk[i, j, k])
    print(f"absolute voxel: ({ax},{ay},{az}) -> {value}")
