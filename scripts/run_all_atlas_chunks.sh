#!/bin/bash

for f in ~/braincube_manual_import/queries/atlas/all_chunks/*.rasql; do
  echo "Running $f"
  while IFS= read -r line; do
    /opt/rasdaman/bin/rasql -q "$line" --user rasadmin --passwd rasadmin
  done < "$f"
done
