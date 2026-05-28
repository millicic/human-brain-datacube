from netCDF4 import Dataset
import numpy as np

FILE = "data/cerebra_atlas_with_coords.nc"
VAR = "atlas"

# first chunk boundaries
x0, x1 = 0, 32
y0, y1 = 0, 32
z0, z1 = 0, 32

nc = Dataset(FILE)
data = nc.variables[VAR]

chunk = data[x0:x1, y0:y1, z0:z1]

print("Chunk boundaries:")
print(f"x={x0}:{x1-1}, y={y0}:{y1-1}, z={z0}:{z1-1}")
print("Chunk shape:", chunk.shape)
print("Chunk dtype:", chunk.dtype)
print("Chunk min:", np.min(chunk))
print("Chunk max:", np.max(chunk))
print("Unique sample:", np.unique(chunk)[:20])

# save flattened sample for inspection
with open("queries/atlas/chunk_0000_values.txt", "w") as f:
    f.write(f"Chunk shape: {chunk.shape}\n")
    f.write(f"Chunk min: {np.min(chunk)}\n")
    f.write(f"Chunk max: {np.max(chunk)}\n")
    f.write("First 200 flattened values:\n")
    flat = chunk.flatten()
    f.write(" ".join(map(str, flat[:200])) + "\n")

print("Wrote queries/atlas/chunk_0000_values.txt")
