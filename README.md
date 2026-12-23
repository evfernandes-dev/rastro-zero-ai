# Rastro Zero AI

Can a pilot learn when to dash? In this headless arcade game, the ship fires
on its own. Every 100 ms, the pilot scores up to 17 moves using seven signals.
The cross-entropy method (CEM) learns their weights from final scores.

This is policy optimization, not an LLM: the trained model is just those seven
weights, with no neural network or language model involved.

## Try it

Node.js 22+ only. No packages, browser or GPU needed.

```sh
node --run evaluate   # compare three pilots
node --run train      # 20 generations x 24 pilots x 5 games
node --run test       # run the tests
node --run verify     # replay the published benchmark
```

Training writes to `runs/`. Evaluation uses your local model if present,
otherwise the [saved model](results/v1/model.json).

## What happened?

All three pilots played the [same 100 unseen seeds](results/v1/episodes.csv).

| Pilot | Mean score | Survived 240s |
| --- | ---: | ---: |
| First random draw | 30,616 | 0/100 |
| Hand-tuned | 129,868 | 90/100 |
| Trained | 130,677 | 84/100 |

The trained pilot outscored the hand-tuned one 63 times but survived less
often. The mean gain was 809 points (95% paired bootstrap interval: -1,886
to +3,571), so the score advantage is uncertain.

![Mean scores for all 24 pilots and the top six across 20 generations](results/v1/training.svg)
