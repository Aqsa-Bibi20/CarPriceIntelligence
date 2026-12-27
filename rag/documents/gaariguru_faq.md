# GaariGuru questions and answers
Source for this file: GaariGuru project data and test results.

## Where does the price data come from?
10,589 PakWheels ads collected on 28 September 2026, from a Kaggle dataset shared for research and educational use. Prices may be outdated.
Source: https://www.kaggle.com/datasets/danishjmeo/pakistan-used-cars-dataset-prices-and-specs-2026

## Is the estimate the real selling price?
No. It is an estimate of the asking price in an ad. The final sale price can differ.
Source: GaariGuru methodology

## How reliable is the estimate?
On test data the Random Forest model had an average error of 4.35 lakh, RMSE 10.86 lakh and R2 0.962. Typical percentage error was larger for cars under 20 lakh (about 13%), and some rare expensive cars had very large errors. R2 is not accuracy.
Source: GaariGuru model evaluation

## What does the model not know?
Accidents, paint, engine condition, service history and whether papers are genuine. Always inspect and verify.
Source: GaariGuru methodology

## What do mileage, variant and assembly mean?
Mileage is kilometres driven. Variant is the version of a model. Assembly (local or imported) is not in this dataset.
Source: GaariGuru data dictionary
