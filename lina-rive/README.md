# Lina Rive source

The editable scene is `scene.rml`. It uses the original transparent Lina poses in
`originals/` as references and embeds the existing optimized WebP versions in
`dist/assets/`. The supplied artwork has full-body flat poses, so the scene
crossfades between the welcome and pointing poses instead of deforming an arm.
Its `Lina guide` state machine has Idle, Pointing, and Returning to idle
states, controlled by the `Lina pose.pointing` view model boolean.

The app's JavaScript moves the single guide between the chat and receipt docks.
Rive changes the pose inside its canvas. Until the runtime file is exported,
the app uses the same original poses as a fallback.

## Verify and export

Install the [official Rive CLI](https://rive.app/agents), then from the
repository root:

```bash
rive lina-rive --verify
rive inspect lina-rive --summary
rive login
rive lina-rive --publish --output-dir=../dist/assets
```

The last command writes `dist/assets/lina.riv`. Publishing requires a Rive
account sign-in; local verification does not. After export, run `npm run serve`
and the app loads `lina.riv` through `@rive-app/canvas`.
