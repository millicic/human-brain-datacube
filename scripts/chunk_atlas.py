from netCDF4 import Dataset

FILE = "data/cerebra_atlas_with_coords.nc"
VAR = "atlas"
CHUNK_X = 32
CHUNK_Y = 32
CHUNK_Z = 32

nc = Dataset(FILE)
data = nc.variables[VAR]
sx, sy, sz = data.shape

print(f"Full shape: {sx} x {sy} x {sz}")
print(f"Chunk size: {CHUNK_X} x {CHUNK_Y} x {CHUNK_Z}")
print()

chunk_id = 0

for x0 in range(0, sx, CHUNK_X):
    x1 = min(x0 + CHUNK_X, sx)
    for y0 in range(0, sy, CHUNK_Y):
        y1 = min(y0 + CHUNK_Y, sy)
        for z0 in range(0, sz, CHUNK_Z):
            z1 = min(z0 + CHUNK_Z, sz)
            print(
                f"chunk {chunk_id:04d}: "
                f"x={x0}:{x1-1}, y={y0}:{y1-1}, z={z0}:{z1-1}"
            )
            chunk_id += 1

print()
print("Total chunks:", chunk_id)
