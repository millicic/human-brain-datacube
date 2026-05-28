from netCDF4 import Dataset

FILE = "data/brain_mri_with_coords.nc"
VAR = "brain"

x, y, z = 0, 0, 0

nc = Dataset(FILE)
value = float(nc.variables[VAR][x, y, z])

print(f"Voxel ({x},{y},{z}) = {value}")
