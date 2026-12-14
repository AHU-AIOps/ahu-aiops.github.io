---
title: 'Uncertainty-Aware Multimodal Anomaly Detection for Microservice Systems With Active Learning'
date: '2026-05'
category: 'journals'
topics: ['Anomaly Detection', 'Microservices']
authors:
  [
    'Hui Dou',
    'Shenglai Guo',
    'Lele Zou',
    'Yiwen Zhang',
    'Pengfei Chen',
    'Zibin Zheng',
  ]
venue: 'IEEE Transactions on Services Computing'
venueShort: 'IEEE TSC'
doi: '10.1109/TSC.2026.3672587'
code_url: https://github.com/slg-frank/muad
description: 'MUAD accounts for uncertainty in metrics, logs and traces to detect microservice anomalies and uses active learning to reduce labeling effort.'
bibtex: |
  @article{multimodal-anomaly-detection2026,
    title = {{Uncertainty-Aware Multimodal Anomaly Detection for Microservice Systems With Active Learning}},
    author = {Dou, Hui and Guo, Shenglai and Zou, Lele and Zhang, Yiwen and Chen, Pengfei and Zheng, Zibin},
    journal = {IEEE Transactions on Services Computing},
    year = {2026},
    pages = {2562--2575},
    doi = {10.1109/TSC.2026.3672587},
    volume = {19},
    number = {3}
  }
toc: false
---

## Abstract

Accurate and robust anomaly detection is critical for microservice system reliability. Recent multimodal approaches have improved detection comprehensiveness by integrating metrics, logs, and traces. However, they often overlook intra-modal uncertainty from noise, ambiguity, or missing data, and inter-modal uncertainty arising from varying predictive capabilities across modalities. Additionally, extensive labeling of multimodal data remains costly. To address these limitations, we propose MUAD, an uncertainty-aware multimodal anomaly detection framework with active learning. MUAD employs a Graph-based Probabilistic Encoder (GPE) to model intra-modal uncertainty through probabilistic representations, and a Confidence-aware Fusion Mechanism (CFM) to dynamically weight modalities based on their prediction confidence. Furthermore, an active learning paradigm iteratively refines the model using high-confidence pseudo-labels and informative samples, maintaining performance under label-deficient conditions. Experiments on three benchmark datasets demonstrate MUAD achieves 98.10% average F1-score, outperforming state-ofthe-art methods by up to 7.87%. Results also confirm its robustness under low-quality data and limited labels.
