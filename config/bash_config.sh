#!/bin/bash

# BrainCube shell configuration.
# Update PROJECT_ROOT if the project is moved to another server or directory.

export PROJECT_ROOT="/home/mitadic/braincube_manual_import"
export DATA_DIR="$PROJECT_ROOT/data"
export QUERY_DIR="$PROJECT_ROOT/queries"
export SCRIPT_DIR="$PROJECT_ROOT/scripts"

# rasdaman-related settings
export RASDAMAN_HOST="localhost"
export RASDAMAN_SERVICE="rasdaman.service"
