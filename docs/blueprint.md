# **App Name**: PhotoStamp

## Core Features:

- Photo Import: Enable users to upload multiple photos for editing.
- Text Overlay: Overlay text on photos, with font pre-set to 'Microhoma'.
- Real-time Text Adjustment: Allow users to adjust font size and position of the text in real-time via a UI.
- Drag-and-Snap: Implement drag-and-snap behavior for text alignment with auto-locking to center/edges.
- Configuration Saving: Users can save the text placement configuration for consistent application across all photos using Firestore.
- Individual Overrides: Provide users with the option to customize text placement for individual photos as needed.
- Download Edited Photos: Allow users to download finalized photos with the applied text overlay. Store the photos using Firebase Storage.

## Style Guidelines:

- Primary color: Deep Indigo (#663399) to convey trust, quality and sophistication.
- Background color: Very light lavender (#F5EEF8), near-white to put visual focus on the photographs.
- Accent color: Violet (#8358DC) to guide the user towards calls to action and highlight interactive elements.
- Font: 'Microhoma' (sans-serif) for overlay text. Note: currently only Google Fonts are supported.
- Body and headline font: 'Inter' (sans-serif) for UI elements, instructions and short informational snippets
- Modern and clear icons for upload, settings, and download actions.
- Responsive layout with a focus on image preview and easy access to editing controls.
- Subtle transitions and animations for a smooth user experience, such as when uploading and saving photos.