from netCDF4 import Dataset
import os

FILE = "data/brain_mri_with_coords.nc"
VAR = "brain"

# first chunk, 16x16x16
x0, x1 = 0, 16
y0, y1 = 0, 16
z0, z1 = 0, 16

out_file = "queries/mri/chunk_00000_voxel_updates.rasql"
os.makedirs("queries/mri", exist_ok=True)

nc = Dataset(FILE)
chunk = nc.variables[VAR][x0:x1, y0:y1, z0:z1]

count = 0

with open(out_file, "w") as f:
    for i in range(chunk.shape[0]):
        for j in range(chunk.shape[1]):
            for k in range(chunk.shape[2]):
                ax = x0 + i
                ay = y0 + j
                az = z0 + k
                value = float(chunk[i, j, k])

                q = (
                    f"update mri_test as m "
                    f"set m[{ax}:{ax},{ay}:{ay},{az}:{az}] "
                    f"assign marray x in [{ax}:{ax},{ay}:{ay},{az}:{az}] values {value}f"
                )
                f.write(q + "\n")
                count += 1

print(f"Wrote {count} updates to {out_file}")
