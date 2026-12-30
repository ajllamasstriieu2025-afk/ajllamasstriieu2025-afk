# Inflation Policy Simulator

**Does adding oil prices improve estimates on an unseen year?** In this classroom dataset it helped a little. Average absolute error fell by 0.034 percentage points.

| Model | Mean absolute error on 2024 rows |
| --- | ---: |
| Country and seven economic indicators | 0.989 pp |
| Same variables plus oil price and its square | 0.955 pp |

Our group built a Streamlit simulator comparing five regression models. I presented the stress test and explained the limits of the predictions. This is a separate, compact follow-up to that part of our work. I used Codex to help build and test it. The original group submission and course data stay private.

## Try it

From this folder, use Python 3.10 or newer. The included coefficients are enough to run the example with the standard library.

```sh
python3 sensitivity.py --start 75 --end 100
python3 -m unittest
```

Moving the oil input from 75 to 100 increases fitted inflation by **0.526 percentage points** with the other inputs fixed. Try changing the starting point. The quadratic term allows the slope to vary over the range.

## Why split by date?

The 100,000 rows describe just 1,200 distinct country and month combinations. A random split could put the same country and month on both sides. I used 79,920 rows from 2020–2023 to fit the models and reserved 20,080 rows from 2024 for evaluation.

Both models use country indicators, interest rates, GDP growth, unemployment, M2, exchange rates, food prices and a supply chain index. The larger model also uses a scaled oil price and its square. The two oil coefficients let the script calculate a change because the fixed terms cancel.

[The fitting script](fit.py) uses NumPy. If you already have the class dataset, you can regenerate the [summary](model.json) with `python3 fit.py /path/to/global_inflation_post_covid.csv`. The CSV stays outside this folder.

## Limits

The evaluation uses economic indicators from the same period as the target. A forecaster would have to check which of those inputs were available at prediction time. The course data has repeated observations and uncertain provenance, so this exercise describes the fitted model only. It cannot establish what a real oil shock would cause.
