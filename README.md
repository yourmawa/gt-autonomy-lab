# gt-autonomy-lab
Browser simulation of revocable permission for assistant actions.
# GT Autonomy Lab

Can you change your mind after an assistant prepares an action? This browser simulation checks whether approval is still active when the assistant tries to carry out a fictional rent transfer.

[Try the interactive demo](https://gt-autonomy-lab.memawizhu.chatgpt.site/)

1. Select **Try the demo** and continue until the assistant prepares the draft.
2. Turn on **Transfer approval**, then leave it on or revoke it.
3. Select **Try the transfer** and compare the outcome. **Event log** shows when the permission changed and when the check ran.

## Run locally

Download [index.html](index.html) and open it in a browser. The demo is self-contained HTML, CSS, and JavaScript. It uses a scripted assistant and fictional data. It requires no accounts, dependencies, API keys, or bank connections.

In `index.html`, `policyAllows()` checks the current approval when `attemptTransfer()` runs. The demo blocks a request if approval has been revoked and accepts a matching request in the simulation if approval is active.

This was built as an individual student project for Silicon Valley Buildathon 2026. The [Experiment 001 report and trial data](https://gentletechnologies.org/experiments/gt-autonomy-lab/experiment-001/) document a separate model-classification pilot.
