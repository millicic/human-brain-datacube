#!/usr/bin/env python3

# =====================================================
# BrainCube Analytical Query Interface
# =====================================================
#
# This script performs region-level analytical queries
# on the MRI datacube using anatomical labels from the
# CerebrA atlas.
#
# Given a brain region name, the script:
# 1. Finds the corresponding atlas label.
# 2. Loads the atlas and MRI datacubes.
# 3. Creates a mask for all voxels belonging to the region.
# 4. Extracts MRI intensity values for those voxels.
# 5. Computes statistical measures.
#
# Reported statistics:
# - voxel count
# - mean intensity
# - minimum intensity
# - maximum intensity
# - standard deviation
#
# Dataset paths and variable names are loaded from the
# central Python configuration file.
# =====================================================
import argparse
import csv
import sys
import numpy as np
from netCDF4 import Dataset

from config.python_config import (
    LABEL_CSV,
    ATLAS_FILE,
    MRI_FILE
)

# Load CerebrA label definitions and find the atlas
# label corresponding to the requested region name.
def find_label(region_name):
    with open(LABEL_CSV, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)

        for row in reader:
            label_name = row.get("Label Name", "")
            if region_name.lower() in label_name.lower():
                return row

    return None


# Main analytical query workflow.
#
# The selected region is converted into an atlas label,
# then the corresponding voxels are extracted from the
# MRI volume and analysed.
def main():
    parser = argparse.ArgumentParser(
        description="Compute MRI intensity statistics for a selected CerebrA brain region."
    )
    parser.add_argument(
        "--region",
        required=True,
        help="Brain region name, e.g. Hippocampus, Thalamus, Putamen"
    )

    args = parser.parse_args()

    row = find_label(args.region)

    if row is None:
        print(f"Region not found in CerebrA label CSV: {args.region}")
        sys.exit(1)

    label = int(row["Mindboggle ID"])
    region_name = row["Label Name"]

    print(f"Region: {region_name}")
    print(f"Atlas label: {label}")
    print("Loading atlas and MRI datacubes...")


    atlas_ds = Dataset(ATLAS_FILE, "r")
    mri_ds = Dataset(MRI_FILE, "r")

    atlas = atlas_ds.variables["atlas"][:]
    brain = mri_ds.variables["brain"][:]

    if atlas.shape != brain.shape:
        print("Error: atlas and MRI volumes do not have the same shape.")
        print(f"Atlas shape: {atlas.shape}")
        print(f"MRI shape: {brain.shape}")
        sys.exit(1)

# Create a binary mask identifying all voxels that
# belong to the selected anatomical structure.
    mask = atlas == label
    values = brain[mask]

    if values.size == 0:
        print("No voxels found for this atlas label.")
        sys.exit(1)

    values = np.asarray(values, dtype=np.float64)

# Display analytical query results.
    print()
    print("Analytical region statistics")
    print("----------------------------")
    print(f"Voxel count: {values.size}")
    print(f"Mean MRI intensity: {np.mean(values):.4f}")
    print(f"Minimum MRI intensity: {np.min(values):.4f}")
    print(f"Maximum MRI intensity: {np.max(values):.4f}")
    print(f"Standard deviation: {np.std(values):.4f}")

    atlas_ds.close()
    mri_ds.close()


if __name__ == "__main__":
    main()
