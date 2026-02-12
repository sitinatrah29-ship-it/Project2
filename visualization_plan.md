# Medical Charges Dashboard Visualization Plan

## Overview
This document outlines the plan to build a dashboard web application to visualize the `medical-charges.csv` dataset. The dashboard will use **D3.js** for data visualization and **Anime.js** for animations.

## Data Analysis
The dataset contains the following columns:
- `age`: Age of the beneficiary.
- `sex`: Gender of the beneficiary (female/male).
- `bmi`: Body Mass Index.
- `children`: Number of children covered by health insurance / Number of dependents.
- `smoker`: Smoking status (yes/no).
- `region`: Beneficiary's residential area in the US (northeast, northwest, southeast, southwest).
- `charges`: Individual medical costs billed by health insurance.

## Technology Stack
- **HTML/CSS/JS**: Core technologies.
- **D3.js (v7)**: For creating dynamic, interactive data visualizations.
- **Anime.js**: For smooth entrance animations and transitions of dashboard elements.

## Visualization Strategy

### 1. Key Metrics (KPI Cards)
Display high-level summary statistics at the top:
- **Total Patients**: Count of rows.
- **Average Charge**: Mean of `charges`.
- **Smoker Percentage**: % of patients who are smokers.
- **Avg BMI**: Mean BMI.

### 2. Charts & Graphs

#### A. BMI vs. Charges Scatter Plot (Interactive)
- **X-Axis**: BMI
- **Y-Axis**: Charges
- **Color**: Smoker status (Red for Yes, Green/Blue for No)
- **Interaction**: Hover to see details (Age, Sex, Region).
- **Insight**: Highlights the correlation between BMI and charges, especially for smokers.

#### B. Charges by Region (Bar Chart)
- **Bi-modal**: Toggle between "Total Charges" and "Average Charges".
- **X-Axis**: Region
- **Y-Axis**: Currency amount
- **Animation**: Bars grow from bottom up using Anime.js.

#### C. Age Distribution (Histogram / Area Chart)
- **X-Axis**: Age groups (bins).
- **Y-Axis**: Count of patients.
- **Insight**: Shows the demographics of the dataset.

#### D. Smoker vs. Non-Smoker Costs (Pie/Donut Chart or Split Bar)
- Visualizing the cost disparity between smokers and non-smokers.
- **Animation**: Segments scale in or rotate in.

#### E. Charges by Sex (Box Plot or Violin Plot)
- **X-Axis**: Sex
- **Y-Axis**: Charges
- **Insight**: Distribution of charges across genders.

## UI/UX Design (Anime.js Integration)
- **Entrance Animation**: Dashboard cards and charts will cascade in (staggered fade-in + slide-up) using Anime.js `stagger`.
- **Transitions**: Smooth transitions when filtering data (e.g., clicking a region to filter other charts).
- **Tooltips**: Animated accumulation of numbers using Anime.js for the KPI cards.

## Implementation Steps

1.  **Setup**: Create `index.html`, `style.css`, `script.js`.
2.  **Data Loading**: Use `d3.csv` to load and parse the data.
3.  **Layout**: Create a grid layout for the dashboard.
4.  **Component Implementation**:
    - Implement KPI cards with counting animations.
    - Implement Scatter Plot.
    - Implement Bar Chart.
    - Implement other charts.
5.  **Styling**: Apply a modern color palette (e.g., dark mode or clean medical blue/white theme).
6.  **Refinement**: Add tooltips and ensure responsiveness.

## Project Structure
```
Project2/
├── medical-charges.csv
├── index.html
├── style.css
├── script.js
└── visualization_plan.md
```
