"""
BrainCube Python Configuration
"""

MRI_FILE = "/home/mitadic/braincube_manual_import/data/brain_mri_with_coords.nc"

ATLAS_FILE = "/home/mitadic/braincube_manual_import/data/cerebra_atlas_with_coords.nc"

LABEL_CSV = "/home/mitadic/braincube_manual_import/data/CerebrA_LabelDetails.csv"

RASDAMAN_SERVICE = "rasmgr"

RASDAMAN_HOST = "localhost"

# =====================================================
# BrainCube Python Configuration
# =====================================================

# NetCDF datasets

MRI_FILE = "data/brain_mri_with_coords.nc"
ATLAS_FILE = "data/cerebra_atlas_with_coords.nc"
LABEL_CSV = "data/CerebrA_LabelDetails.csv"

# NetCDF variable names

MRI_VARIABLE = "brain"
ATLAS_VARIABLE = "atlas"

# Chunk dimensions used during import

CHUNK_X = 32
CHUNK_Y = 32
CHUNK_Z = 32

MRI_CHUNK_SIZE = 16
