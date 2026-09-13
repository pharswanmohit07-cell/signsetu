# SignSetu training dataset

SignSetu's browser model uses normalized MediaPipe hand landmarks, not raw RGB frames.

## Recommended sources

- **CISLR** for isolated ISL word recognition. It contains roughly 4,700 ISL words and video annotations.
- **iSign / ISLTranslate** for later continuous sentence translation.
- SignSetu's own recordings should be added for domain adaptation and final validation.

Do not substitute WLASL as the primary vocabulary: WLASL is American Sign Language, while SignSetu targets Indian Sign Language.

## MVP vocabulary

Start with the ten labels in `public/models/sign_labels.json`:

`HELLO, THANK_YOU, YES, NO, HELP, WATER, FOOD, HOME, STATION, UNKNOWN`

Expand only after signer-held-out validation is reliable.

## Expected generated file

`static_landmarks.npz` contains:

- `X`: float32 array `[N, 126]`
- `y`: int64 array `[N]`
- `labels`: string array of class names

Each 126-vector is two 21-landmark hands × XYZ. Missing hands are zero-filled. Each hand is wrist-centered and normalized by wrist-to-middle-MCP distance.

## Split policy

Do not randomly split individual frames from the same signer between train and validation. Keep entire signers held out so the validation score measures generalization to a new person.
