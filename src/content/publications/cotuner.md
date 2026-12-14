---
title: 'COTuner: Joint Optimization of Resource Configuration and Software Parameters for Recurring Streaming Jobs on the Cloud'
date: '2024-05-06'
category: 'conferences'
topics: ['Configuration Tuning', 'Big Data Systems', 'Resource Configuration']
authors:
  [
    'Hui Dou',
    'Shanshan Zhu',
    'Yuxuan Zhou',
    'Yiwen Zhang',
    'Jicheng Mei',
    'Yang Wu',
    'Jiaqing Dai',
  ]
venue: '2024 IEEE 24th International Symposium on Cluster, Cloud and Internet Computing (CCGrid)'
venueShort: 'CCGrid'
doi: '10.1109/CCGRID59990.2024.00019'
description: 'COTuner jointly selects cloud resources and software settings to reduce the cost of recurring stream processing jobs.'
bibtex: |
  @inproceedings{cotuner2024,
    title = {{COTuner: Joint Optimization of Resource Configuration and Software Parameters for Recurring Streaming Jobs on the Cloud}},
    author = {Dou, Hui and Zhu, Shanshan and Zhou, Yuxuan and Zhang, Yiwen and Mei, Jicheng and Wu, Yang and Dai, Jiaqing},
    booktitle = {2024 IEEE 24th International Symposium on Cluster, Cloud and Internet Computing (CCGrid)},
    year = {2024},
    pages = {87--96},
    doi = {10.1109/CCGRID59990.2024.00019}
  }
toc: false
---

## Abstract

Considering the operational efficiency and cost-effectiveness, big data pipelines are increasingly deployed on the cloud. Since streaming jobs often recur at specific intervals, selecting appropriate resource configuration and software parameters for these recurring jobs can significantly reduce resource costs. However, the high-dimensional configuration space and the time and cost-consuming configuration evaluation together makes this joint optimization problem quite difficult if not impossible. To address this challenging problem, this paper introduces a framework called COTuner which is able jointly auto-tune the resource configuration and software parameters for recurring streaming jobs deployed on the cloud. Specifically, COTuner first introduces a pseudo-point mechanism into the BO dropout algorithm to address the formulated high-dimensional black-box optimization problem while improving the convergence rate. Besides, COTuner is also able to be quick adaptive to different scenarios via the ability to adaptively adjusting its hyperparameters. We evaluated the effectiveness and efficiency of COTuner with three different stream processing jobs from Hibench under a local streaming pipeline consisting of Kafka and Flink. Experimental results show that COTuner can achieve better resource costs than all the other four baseline methods under the same performance constraint. In addition, we also leverage ablation experiments to analyze and illustrate the function of each proposed techniques in COTuner.
