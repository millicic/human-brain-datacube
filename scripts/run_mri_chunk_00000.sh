#!/bin/bash

while IFS= read -r line; do
  rasql -q "$line" --user rasadmin --passwd rasadmin
done < queries/mri/chunk_00000_voxel_updates.rasql
