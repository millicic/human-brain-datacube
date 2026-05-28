from netCDF4 import Dataset
import numpy as np
import json

FILE = "data/cerebra_atlas_with_coords.nc"
VAR = "atlas"

# chunk 0231 boundaries
x0, x1 = 32, 64
y0, y1 = 128, 160
z0, z1 = 96, 128

nc = Dataset(FILE)
data = nc.variables[VAR]

chunk = data[x0:x1, y0:y1, z0:z1].astype(np.int32)

print("Chunk shape:", chunk.shape)
print("Chunk min:", np.min(chunk))
print("Chunk max:", np.max(chunk))
print("Unique values:", np.unique(chunk))

# save nested list
nested = chunk.tolist()

with open("queries/atlas/chunk_0231_values.json", "w") as f:
    json.dump(nested, f)

with open("queries/atlas/chunk_0231_summary.txt", "w") as f:
    f.write(f"x={x0}:{x1-1}, y={y0}:{y1-1}, z={z0}:{z1-1}\n")
    f.write(f"shape={chunk.shape}\n")
    f.write(f"min={np.min(chunk)}\n")
    f.write(f"max={np.max(chunk)}\n")
    f.write(f"unique={np.unique(chunk)}\n")
    f.write(f"nonzero={np.count_nonzero(chunk)}\n")

print("Wrote queries/atlas/chunk_0231_values.json")
print("Wrote queries/atlas/chunk_0231_summary.txt")
