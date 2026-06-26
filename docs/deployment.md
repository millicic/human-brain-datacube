# Deployment Guide

## Requirements

- Ubuntu 24.04
- Python 3.10+
- Node.js 20+
- npm
- PHP
- rasdaman

## Installation

Clone repository:

git clone <repository>

Install frontend dependencies:

cd braincube_ts_viewer
npm install

Install Python dependencies:

pip install numpy pandas netCDF4

## Configuration

Edit:

config/python_config.py
config/bash_config.sh
braincube_ts_viewer/src/frontend_config.ts

## Starting Services

Verify rasdaman:

systemctl status rasdaman.service

Start frontend:

cd braincube_ts_viewer
npm run dev -- --host 0.0.0.0 --port 5173

## Verification

Test:

- voxel lookup
- coordinate jump
- atlas overlay
- orthogonal views
- analytical query
