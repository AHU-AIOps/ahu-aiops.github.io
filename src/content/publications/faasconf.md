---
title: 'FaaSConf: QoS-aware Hybrid Resources Configuration for Serverless Workflows'
date: '2024-10-27'
category: 'conferences'
topics: ['Resource Configuration', 'Serverless Computing']
authors:
  [
    'Yilun Wang',
    'Pengfei Chen',
    'Hui Dou',
    'Yiwen Zhang',
    'Guangba Yu',
    'Zilong He',
    'Haiyu Huang',
  ]
venue: 'Proceedings of the 39th IEEE/ACM International Conference on Automated Software Engineering'
venueShort: 'ASE'
doi: '10.1145/3691620.3695477'
pdf_url: https://dl.acm.org/doi/pdf/10.1145/3691620.3695477
code_url: https://github.com/wiluen/FaaSConf
description: 'FaaSConf coordinates resource allocation across serverless functions to meet quality of service targets as workloads change.'
bibtex: |
  @inproceedings{faasconf2024,
    title = {{FaaSConf: QoS-aware Hybrid Resources Configuration for Serverless Workflows}},
    author = {Wang, Yilun and Chen, Pengfei and Dou, Hui and Zhang, Yiwen and Yu, Guangba and He, Zilong and Huang, Haiyu},
    booktitle = {Proceedings of the 39th IEEE/ACM International Conference on Automated Software Engineering},
    year = {2024},
    pages = {957--969},
    doi = {10.1145/3691620.3695477}
  }
toc: false
---

## Abstract

Serverless computing, also known as Function-as-a-Service (FaaS), is a significant development trend in modern software system architecture. The workflow composition of multiple short-lived functions has emerged as a prominent pattern in FaaS, exposing a considerable resources configuration challenge compared to individual independent serverless functions. This challenge unfolds in two ways. Firstly, workflows frequently encounter dynamic and concurrent user workloads, increasing the risk of QoS violations. Secondly, the performance of a function can be affected by the resource reprovision of other functions within the workflow. With the popularity of the mode of concurrent processing in one single instance, concurrency limit as a critical configuration parameter imposes restrictions on the capacity of requests per instance. In this study, we present FaaSConf, a QoS-aware hybrid resource configuration approach that uses multi-agent reinforcement learning (MARL) to configure hybrid resources, including hardware resources and concurrency, thereby ensuring end-to-end QoS while minimizing resource costs. To enhance decision-making, we employ an attention technique in MARL to capture the complex performance dependencies between functions. We further propose a safe exploration strategy to mitigate QoS violations, resulting in a safer and efficient configuration exploration. The experimental results demonstrate that FaaSConf outperforms state-of-the-art approaches significantly. On average, it achieves a 26.5% cost reduction while exhibiting robustness to dynamic load changes.
