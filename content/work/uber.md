---
title: How much Arm capacity should we plan for?
company: Uber
weight: 1
topic: Infrastructure
date: 2026-12-30T20:37:59+00:00
modified: 2027-01-01
description: At Uber, I proposed using groups of representative workloads to forecast demand for Arm servers before every system had been tested.
outcome: We forecast Arm capacity by testing a sample from each group of similar workloads, then refined the forecast as each group was qualified.
---
At Uber I helped build and run [Odin](https://www.uber.com/us/en/blog/odin-stateful-platform/), Uber's stateful orchestration platform. We wanted to get more performance from the servers we ran. That meant finding out which workloads made sense to run on Arm processors.

There was a catch. We needed a capacity forecast for Oracle Cloud Infrastructure and Ampere while we were working out which storage systems could run well on the hardware.

## Problem
<span id="how-do-you-forecast-demand-before-youve-tested-everything"></span>

How do you forecast demand before you've tested everything?

I proposed grouping workloads by characteristics they shared and testing a sample from each group. As we qualified each group, we could use the results to estimate how much capacity we would need.

The distinction matters for storage. A system that spends most of its time waiting for data from disk might see little benefit from a faster processor. The balance between compute, memory and storage matters more than a single benchmark.

## Decision
<span id="who-would-make-time-for-the-work"></span>

The engineers we needed were spread across teams with their own priorities. I took the proposal to their leaders. I brought the teams together and divided up the work. The engineers tested the workloads and we used the results to refine our forecast.

## Result
<span id="what-moved-to-arm"></span>

The forecast came from those grouped tests, not from waiting until every system had been tried on the new hardware.

In February 2025, Andreas Lykke and Jesper Borlum [reported that Uber was running more than 2,800 stateless Go services on Arm](https://www.uber.com/us/en/blog/adopting-arm-at-scale-transitioning-to-a-multi-architecture-environment/). That figure describes the broader migration. The work on qualifying stateful systems was a separate part of the effort.

For a closer look at how the hardware choices differed for storage and other workloads, read [Uber's account of the work with OCI and Ampere](https://www.uber.com/us/en/blog/how-uber-oci-and-ampere-co-optimized-oci-ampereone-m-a4-compute/).

## Wider outcomes of the teams I led

The teams I led moved millions of cores from Uber's own data centers to Oracle and Google Cloud, brought Arm into the fleet alongside x86, and took autoscaler adoption from 58% to 100%. Those are wider outcomes of that work. They are not the result of the Arm forecasting decision above.
