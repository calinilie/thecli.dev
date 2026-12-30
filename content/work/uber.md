---
title: How much Arm capacity should we plan for?
company: Uber
weight: 1
topic: Infrastructure
description: At Uber, I proposed using groups of representative workloads to forecast demand for Arm servers before we had tested every system.
---
At Uber, I led engineering teams working on compute and storage. We wanted to get more performance for each dollar we spent on servers. That meant finding out which workloads made sense to run on Arm processors.

There was a catch. We needed a capacity forecast for Oracle Cloud Infrastructure and Ampere while we were working out which storage systems could run well on the hardware.

## How do you forecast demand before you’ve tested everything?

I proposed grouping workloads by characteristics they shared and testing a sample from each group. As we qualified each group, we could use the results to estimate how much capacity we’d need.

The distinction matters for storage. A system that spends most of its time waiting for data from disk might see little benefit from a faster processor. The balance between compute, memory and storage matters more than a single benchmark.

## Who would make time for the work?

The engineers we needed were spread across teams with their own priorities. I took the proposal to their leaders. Uber already had a company-wide cost objective, so I made the case for funding the work in terms of what we could save.

I brought the teams together and divided up the work. The engineers tested the workloads and we used the results to refine our forecast.

## What moved to Arm?

In February 2025, Andreas Lykke and Jesper Borlum [reported that Uber was running more than 2,800 stateless Go services on Arm](https://www.uber.com/us/en/blog/adopting-arm-at-scale-transitioning-to-a-multi-architecture-environment/). That figure describes the broader migration. Our work on qualifying stateful systems was a separate part of the effort.

For a closer look at how the hardware choices differed for storage and other workloads, read [Uber’s account of the work with OCI and Ampere](https://www.uber.com/us/en/blog/how-uber-oci-and-ampere-co-optimized-oci-ampereone-m-a4-compute/).
