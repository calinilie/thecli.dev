---
title: How much Arm capacity should we plan for?
company: Uber
weight: 1
topic: Infrastructure
date: 2026-12-30T20:37:59+00:00
modified: 2026-12-31
description: At Uber I helped build and run Odin. The teams I led moved millions of cores to Oracle and Google Cloud, brought Arm into the fleet, and took autoscaler adoption from 58% to 100%.
outcome: The teams I led moved millions of cores to Oracle and Google Cloud, brought Arm into the fleet alongside x86, and took autoscaler adoption from 58% to 100%.
---
At Uber I helped build and run [Odin](https://www.uber.com/blog/odin-stateful-platform/), Uber's stateful orchestration platform. The teams I led moved millions of cores from Uber's own data centers to Oracle and Google Cloud, brought Arm into the fleet alongside x86, and took autoscaler adoption from 58% to 100%.

## Problem

We wanted to get more performance from the servers we ran. That meant finding out which workloads made sense to run on Arm processors.

There was a catch. We needed a capacity forecast for Oracle Cloud Infrastructure and Ampere while we were working out which storage systems could run well on the hardware.

## Decision

I proposed grouping workloads by characteristics they shared and testing a sample from each group. As we qualified each group, we could use the results to estimate how much capacity we would need.

The distinction matters for storage. A system that spends most of its time waiting for data from disk might see little benefit from a faster processor. The balance between compute, memory and storage matters more than a single benchmark.

The engineers we needed were spread across teams with their own priorities. I took the proposal to their leaders. I brought the teams together and divided up the work. The engineers tested the workloads and we used the results to refine our forecast.

## Result

The teams I led moved millions of cores from Uber's own data centers to Oracle and Google Cloud, brought Arm into the fleet alongside x86, and took autoscaler adoption from 58% to 100%.

In February 2025, Andreas Lykke and Jesper Borlum [reported that Uber was running more than 2,800 stateless Go services on Arm](https://www.uber.com/us/en/blog/adopting-arm-at-scale-transitioning-to-a-multi-architecture-environment/). That figure describes the broader migration. The work on qualifying stateful systems was a separate part of the effort.

For a closer look at how the hardware choices differed for storage and other workloads, read [Uber's account of the work with OCI and Ampere](https://www.uber.com/us/en/blog/how-uber-oci-and-ampere-co-optimized-oci-ampereone-m-a4-compute/).
