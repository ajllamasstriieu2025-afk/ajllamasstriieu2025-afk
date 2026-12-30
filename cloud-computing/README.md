# How long does a request take on a new Azure worker?

I used an individual Cloud Computing project at IE University to explore what happens after a file upload and how much the wait can vary between requests.

## Following an order file

Uploading a CSV to Blob Storage generated an Event Grid notification. A Durable Functions workflow split it into batches of up to 250 orders, processed them in parallel and saved a regional summary. The workflow used the file path and version to identify the job so repeated notifications for the same upload could be recognized.

The Azure run and local run agreed on all four regional totals for **1,200 synthetic orders, 12,600 units and 34,878,200 cents**. The five batches included a final partial batch of 200.

## Timing a separate HTTP endpoint

I looked at three successful requests to a lightweight endpoint on the same app. The first and second landed on the same worker. A different worker handled the third.

| Request | Worker | Worker age at response | Total time |
| --- | --- | ---: | ---: |
| 1 | A | 868 ms | 3.329 s |
| 2 | A | 1,055 ms | 0.165 s |
| 3 | B | 917 ms | 3.676 s |

The two slower responses came from recently started workers. These measurements include network time, and an earlier probe timed out. They measure the HTTP endpoint separately from the order job.

For a background upload, I’d give the user a receipt right away and show the job status. For a user waiting on a search result, I’d measure latency across many sessions and compare the cost of keeping capacity warm with how often delays affect people.

## Check the totals

Run `python3 reconcile.py` with Python 3.10 or later. The script compares the regional totals from the two recorded runs and checks the combined result. It runs locally without an Azure account.

This write-up covers my individual assignment. I used Codex for implementation and testing. The course repositories, deployment configuration and raw logs stay private.
