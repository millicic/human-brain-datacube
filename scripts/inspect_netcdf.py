from netCDF4 import Dataset
import numpy as np

FILE = "data/cerebra_atlas_with_coords.nc"
VAR = "atlas"

nc = Dataset(FILE)
data = nc.variables[VAR][:]

print("Variable:", VAR)
print("Shape:", data.shape)
print("Dtype:", data.dtype)
print("Min:", np.min(data))
print("Max:", np.max(data))
print("Unique sample:", np.unique(data)[:30])
print("Nonzero voxels:", np.count_nonzero(data))
