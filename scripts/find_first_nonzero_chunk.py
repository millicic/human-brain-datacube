from netCDF4 import Dataset
import numpy as np

FILE = "data/cerebra_atlas_with_coords.nc"
VAR = "atlas"
CHUNK_X = 32
CHUNK_Y = 32
CHUNK_Z = 32

nc = Dataset(FILE)
data = nc.variables[VAR]
sx, sy, sz = data.shape

found = False
chunk_id = 0

for x0 in range(0, sx, CHUNK_X):
    x1 = min(x0 + CHUNK_X, sx)
    for y0 in range(0, sy, CHUNK_Y):
        y1 = min(y0 + CHUNK_Y, sy)
        for z0 in range(0, sz, CHUNK_Z):
            z1 = min(z0 + CHUNK_Z, sz)

            chunk = data[x0:x1, y0:y1, z0:z1]
            nonzero = np.count_nonzero(chunk)

            if nonzero > 0:
                print("First nonzero chunk found")
                print(f"chunk_id: {chunk_id:04d}")
                print(f"x={x0}:{x1-1}, y={y0}:{y1-1}, z={z0}:{z1-1}")
                print("shape:", chunk.shape)
                print("min:", np.min(chunk))
                print("max:", np.max(chunk))
                print("unique sample:", np.unique(chunk)[:20])
                print("nonzero voxels:", nonzero)

                with open("queries/atlas/first_nonzero_chunk_info.txt", "w") as f:
                    f.write(f"chunk_id: {chunk_id:04d}\n")
                    f.write(f"x={x0}:{x1-1}, y={y0}:{y1-1}, z={z0}:{z1-1}\n")
                    f.write(f"shape: {chunk.shape}\n")
                    f.write(f"min: {np.min(chunk)}\n")
                    f.write(f"max: {np.max(chunk)}\n")
                    f.write(f"nonzero voxels: {nonzero}\n")
                    f.write("unique sample: ")
                    f.write(" ".join(map(str, np.unique(chunk)[:50])))
                    f.write("\n")

                found = True
                break

            chunk_id += 1
        if found:
            break
    if found:
        break

if not found:
    print("No nonzero chunk found.")
