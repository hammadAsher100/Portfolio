import type { projects } from './projects'

export const decisions = {
  medimind: [
    'Separate inference from the patient workspace',
    'Django handles accounts and history while FastAPI serves models. Updating an image model can leave the dashboard intact, but the two services must agree on input formats and handle timeouts.',
  ],
  alzheimer: [
    'Keep both models on the same scan',
    'Side-by-side predictions make disagreements visible. The overall accuracy can hide errors in smaller classes, so the interface also lets visitors compare recall and F1 scores.',
  ],
  kidney: [
    'Route each slice to one specialist',
    'One classifier chooses which segmentation model to run. This avoids running every specialist on every image, but a classification error can send a slice down the wrong path.',
  ],
  tartarus: [
    'Challenge a sensor reading before accepting it',
    'Independent agents can question the first explanation for an anomaly. Each round adds latency and model calls, and agreement alone cannot prove a verdict.',
  ],
  bank: [
    'Version training inputs and releases',
    'DVC tracks the training data and MLflow tracks model runs. Reproducing a release is easier when those records stay linked, at the cost of more artifacts to maintain.',
  ],
  medicore: [
    'Keep shared records in one database',
    'Different roles need different views of the same appointments and inventory. A shared PostgreSQL database keeps those views connected and makes permission checks important at every entry point.',
  ],
  weather: [
    'Normalize API responses before plotting',
    'A common transformation step keeps charts independent of the source formats. An upstream field change still needs to be handled before the dashboard can use the response.',
  ],
  cinema: [
    'Serve the schedule as static JSON',
    'A browser can filter showtimes locally without a server request for every selection. Shared seat reservations would need a separate service to resolve competing bookings.',
  ],
} satisfies Record<(typeof projects)[number]['id'], [string, string]>
