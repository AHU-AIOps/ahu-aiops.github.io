---
title: 'EFTuner: A Bi-Objective Configuration Parameter Auto-Tuning Method Towards Energy-Efficient Big Data Processing'
date: '2023-08-04'
category: 'conferences'
topics: ['Configuration Tuning', 'Big Data Systems', 'Energy Efficiency']
authors:
  [
    'Hui Dou',
    'Xing Wei',
    'Kang Wang',
    'Yiwen Zhang',
    'Pengfei Chen',
    'Yuee Huang',
  ]
venue: 'Proceedings of the 14th Asia-Pacific Symposium on Internetware'
venueShort: 'Internetware'
doi: '10.1145/3609437.3609443'
pdf_url: https://dl.acm.org/doi/pdf/10.1145/3609437.3609443
description: 'EFTuner predicts how configuration choices affect both processing time and energy use across different input sizes.'
bibtex: |
  @inproceedings{eftuner2023,
    title = {{EFTuner: A Bi-Objective Configuration Parameter Auto-Tuning Method Towards Energy-Efficient Big Data Processing}},
    author = {Dou, Hui and Wei, Xing and Wang, Kang and Zhang, Yiwen and Chen, Pengfei and Huang, Yuee},
    booktitle = {Proceedings of the 14th Asia-Pacific Symposium on Internetware},
    year = {2023},
    pages = {292--301},
    doi = {10.1145/3609437.3609443}
  }
toc: false
---

## Abstract

Energy-efficiency now severely restricts the sustainable operation and development of big data services. In this paper, we propose a bi-objective configuration parameters auto-tuning method EFTuner towards energy-efficient big data processing. Following the sampling-modeling-searching workflow, EFTuner first leverages the Latin Hypercube Sampling to collect configuration sample data under multiple dataset input sizes and then separately build a datasize-aware prediction model for performance and energy consumption with Stochastic Gradient Boosted Regression Tree. Besides, to avoid meaningless variation in the evolutionary process of original NSGA-II, EFTuner also explores the Pareto-optimal configurations with a novel parameter importance-based mutation operation. Experiments conducted on a local 3-node Spark cluster with three different applications verify the advantages of EFTuner over the baselines.
