# Setu

Setu is a computer-vision learning prototype exploring Indian Sign Language (ISL) hand-gesture tracking and speech-oriented interfaces. It is intended for students and developers interested in browser computer vision and accessible interaction.

> **Status:** Prototype / in progress. This repository does not currently contain a trained, validated ISL translation model or a packaged, reproducible backend. Do not treat the interface as a complete sign-language translator.

## Features present in the repository

- React landing page and dashboard.
- Live-camera and uploaded-video interface modes.
- Browser-side hand and face landmark tracking with MediaPipe Tasks Vision.
- Finger-position analysis and experimental temporal gesture recognition.
- A legacy local Flask integration path for prediction and mirror-mode endpoints.

## Technology

- React 19, TypeScript, Vite
- MediaPipe Tasks Vision
- ONNX Runtime Web dependency
- Experimental Python path: Flask, OpenCV, MediaPipe, TensorFlow, and pyttsx3

## Run the frontend

Requirements: Node.js 22+ and npm.

```bash
npm ci
npm run dev
```

To check the project:

```bash
npm run lint
npm run build
```

The Vite server prints the local development URL in the terminal.

## Screenshots and demo

The repository contains a dashboard image at [public/images/console-screenshot.jpg](public/images/console-screenshot.jpg).

The About section currently lists a Vercel URL, but the most recent recorded Vercel deployment failed. Do not rely on it as a working public demo until a new deployment is confirmed.

## Environment variables

No Vite frontend environment-variable names were identified in the inspected frontend source. The legacy Flask code currently uses local `localhost:5000` endpoints. It is not packaged for independent deployment yet.

## Current limitations and TODOs

- Supply and validate a trained ISL recognition model; the checked-in label list is not a trained model.
- Package the Flask backend with a complete dependency manifest and model assets.
- Add automated tests and verify the complete camera-to-translation workflow.
- Confirm the source and publication permissions for all bundled photographs, hand/face imagery, and datasets before any public release.
- Review the repository's full Git history for credentials and personal data; the current-tree review is not a substitute for a complete history scan.

## Credits and contributor record

The default-branch commit history inspected for this README records 56 commits by `pharswanmohit07-cell` and 2 by `Anshul-Bartwal`. It does not show commits attributed to `viratpaudel`. Confirm any contributions made outside attributed commits before adding further collaborator credits.

## License

The repository includes an MIT license for code. That license does not establish publication rights for third-party images, datasets, models, fonts, or other bundled assets. Asset permissions remain to be confirmed.
