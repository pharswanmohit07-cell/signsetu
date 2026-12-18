# Setu

A computer-vision learning prototype exploring Indian Sign Language (ISL) hand-gesture recognition, visual tracking, and speech-oriented interaction.

## Purpose and audience

Setu is intended for developers and students exploring computer vision, browser-based landmark tracking, and accessible communication interfaces. The current implementation should be treated as a prototype, not a complete or validated ISL translation product.

## Features

- Landing page and dashboard UI.
- Live-camera and uploaded-video interface modes.
- Browser-side hand and face landmark tracking using MediaPipe Tasks Vision.
- Visual hand/finger analysis and a temporal gesture-recognition fallback.
- An experimental local Flask integration path for prediction and mirror-mode endpoints.
- A sample console image for illustrating the UI.

**Important limitation:** the gesture-recognition source describes a temporal fallback while a trained ISL model is still to be supplied. A trained end-to-end ISL translation model and reliable sentence-level translation are not established by the tracked code. Do not present the marketing copy as proof of those capabilities.

## Tech stack

- React 19
- TypeScript
- Vite
- MediaPipe Tasks Vision
- ONNX Runtime Web dependency
- Experimental Python path: Flask, OpenCV, MediaPipe, TensorFlow, and pyttsx3

## Screenshots and demo

![Setu console screenshot](public/images/console-screenshot.jpg)

TODO: add a verified hosted demo link. The repository contains a screenshot asset but no verified public deployment URL.

## Prerequisites

- Node.js
- npm

The browser frontend can be installed and started independently. The legacy Python backend path is experimental: the root does not currently contain a complete Python requirements file, and the model artifacts expected by `app.py` are not present in the tracked tree.

## Install and run the frontend

From the repository root:

```bash
npm ci
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

Run linting:

```bash
npm run lint
```

The Vite development server prints its local URL in the terminal.

## Environment variables

No frontend environment-variable names were identified in the inspected Vite source/configuration. The experimental Flask path currently calls local endpoints on `http://localhost:5000`; configure that integration only after adding and documenting a complete backend setup.

## Tests

No automated test script or test directory was identified in the current repository scan.

## Project status

Prototype / in progress. The UI and landmark-tracking components are present. Trained ISL model supply, backend dependency packaging, model evaluation, and end-to-end translation validation remain TODO.

## License

MIT License (see [LICENSE](LICENSE)).
