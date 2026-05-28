#!/bin/bash

while IFS= read -r line; do
  rasql -q "$line" --user rasadmin --passwd rasadmin
done < queries/atlas/chunk_0231_updates.rasql
