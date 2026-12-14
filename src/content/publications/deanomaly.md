---
title: 'DeAnomaly: Anomaly Detection for Multivariate Time Series Using Robust Decomposition and Memory-Augmented Diffusion Models'
date: '2025'
category: 'journals'
topics: ['Anomaly Detection', 'Time Series']
authors:
  ['Hui Dou', 'Pengcheng Shi', 'Yiwen Zhang', 'Pengfei Chen', 'Zibin Zheng']
venue: 'IEEE Transactions on Instrumentation and Measurement'
venueShort: 'IEEE TIM'
doi: '10.1109/TIM.2025.3570337'
code_url: https://github.com/bbuu000/DeAnomaly
description: 'DeAnomaly separates recurring patterns from multivariate time series and uses a diffusion model to detect anomalies in the residuals.'
bibtex: |
  @article{deanomaly2025,
    title = {{DeAnomaly: Anomaly Detection for Multivariate Time Series Using Robust Decomposition and Memory-Augmented Diffusion Models}},
    author = {Dou, Hui and Shi, Pengcheng and Zhang, Yiwen and Chen, Pengfei and Zheng, Zibin},
    journal = {IEEE Transactions on Instrumentation and Measurement},
    year = {2025},
    pages = {1--14},
    doi = {10.1109/TIM.2025.3570337},
    eid = {3538714},
    volume = {74}
  }
toc: false
---

## Abstract

Multivariate time series anomaly detection (MTS-AD) is of great significance in various modern industrial applications and IT systems. Recently, some unsupervised deep models have been developed for MTS-AD. However, these methods often struggle to handle the complex temporal patterns and inevitable noise in MTS data, resulting in limited performance. To overcome these challenges, we propose DeAnomaly, a novel anomaly detection framework based on time series decomposition. Specifically, DeAnomaly employs a two-phase training paradigm, consisting of structural pattern elimination and anomaly detection on remainders. The structural pattern elimination phase learns normal trend and seasonal components through spatial relationship modeling and time-frequency analysis, which are subsequently removed from the original time series to overcome the limitation of complex temporal patterns. The anomaly detection phase utilizes the robust characteristics of noise with denoising diffusion models to identify and distinguish between noise and actual anomalies. Since anomalies and small random fluctuations are mainly retained in the remainders, anomalies will be more clearly exposed. In this way, DeAnomaly can detect anomalies more accurately and robustly. We conduct extensive experiments on four real-world datasets and 13 baselines, experimental results demonstrate that DeAnomaly outperforms these state-of-the-arts.
