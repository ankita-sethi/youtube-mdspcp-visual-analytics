# YouTube Visual Analytics Dashboard (MDS + PCP + Clustering)

An interactive dashboard to explore the **Global YouTube Statistics 2023** dataset using:
MDS plots for dimensionality reduction, clustering for grouping channels, and a parallel coordinates plot for multi feature comparison.

## Demo

Add your YouTube link here once uploaded  
Demo video: https://youtu.be/YOUR_VIDEO_ID

## Dataset

Global YouTube Statistics 2023 (Kaggle)  
https://www.kaggle.com/datasets/nelgiriyewithana/global-youtube-statistics-2023

The dataset includes 588 channels and 16 attributes such as subscribers, views, uploads, earnings ranges, country, and channel type.

## What this project does

### Task 4: MDS plots

1. **MDS Data Plot**
   Uses metric MDS with **Euclidean distance** on scaled numerical features.  
   Output is a 2D scatterplot colored by **cluster ID**.

2. **MDS Variables Plot**
   Builds a correlation based distance matrix using:
   (1 - |correlation|)  
   Then applies metric MDS to plot variables in 2D to visualize relationships between features.

### Task 5: Parallel Coordinates Plot (PCP)

Visualizes multi dimensional data where:
Each axis is one feature  
Each line is one YouTube channel  
Lines are colored by **cluster ID**

Includes interaction to reorder axes so patterns become easier to see.

### Task 6: Correlation guided PCP ordering

Uses the variables MDS plot as a guide for ordering axes.
The user can click variables in sequence and the PCP axes follow that same order.

## Key implementation details

- Backend Python API computes:
  - data cleaning and scaling
  - k means clustering
  - metric MDS for data and variables
- Frontend D3.js renders:
  - MDS scatterplots
  - PCP using HTML canvas for performance
  - interactive axis ordering
- A loading spinner is used because MDS can take time
- API results are cached in session storage to speed up repeated interactions

## Tech stack

- Python (API, preprocessing, clustering, MDS)
- scikit learn (MDS, scaling, k means)
- JavaScript + D3.js (interactive visualizations)
- HTML Canvas (fast PCP rendering)

## Project structure

Example layout you can follow

src  
Frontend D3 code

server  
Python API code

data  
Dataset files or processed outputs

report  
PDF report

## Run locally

### 1) Start backend

Go into server folder and run your API.

Example:
python3 -m venv .venv  
source .venv/bin/activate  
pip install -r requirements.txt  
python app.py

### 2) Start frontend

Open the frontend project and run:

npm install  
npm start

Then open:
http://localhost:3000

## Notes

If MDS feels slow, that is expected. This project uses a loading spinner and caching to keep the UI responsive.

## References

- D3 documentation: https://d3js.org/
- D3 graph gallery: https://www.d3-graph-gallery.com/
- W3Schools: https://www.w3schools.com/
