### Worker tuning

**You own the measurement. Change one capacity knob against a measured bottleneck.** Read the plain `temporal-workertuning` skill before touching worker options.

1. Define the metric and workload. Pick one primary symptom such as schedule-to-start latency, slot starvation, worker CPU or memory saturation, throughput ceiling, or poller starvation. State the target, measurement window, sample count, and workload. Vet the plan with **benchmark-checklist** and **principle-explain-the-number**.
2. Capture the baseline. Record worker configuration, slot supplier and tuner settings, concurrency options, task queue settings, deployment size, poller counts, workflow cache settings, and the relevant SDK metrics from **temporal-observability** or the plain skill's metrics guide. Confirm the workload reproduces the symptom.
3. Locate the limiting resource. Separate workflow task capacity, activity task capacity, poller capacity from the frontend, worker cache or memory pressure, activity blocking an async event loop, task queue rate limits, and downstream service capacity. Reject a hypothesis that the baseline contradicts.
4. Change one variable at a time in the project configuration or code. Follow the plain skill's constraints, including the conflict between worker tuners and legacy max-concurrent options, and the difference between fixed and resource-based slot metrics. For a code change, delegate to `temporal-agent` with the config diff, expected metric movement, and unchanged behavior contract.
5. Re-measure on the same workload and compare. Run enough samples to separate noise. Report baseline, post-change, delta, and variance. Revert changes that do not move the target.
6. Verify worker startup, task registration, and a real workflow run still work. Keep only accepted wins with measurements, follow **sequence-verifiable-units**, and run **Opening a PR**.

**Reply:** baseline and post-change numbers with artifacts, the bottleneck found, the exact knob changed, why other candidates were ruled out, and the workload and sample limits. Use a table for experiment rounds.
