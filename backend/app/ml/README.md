# app/ml

Model files belong here, named `{name}_{version}`:

- `steering_wheel_01.keras` – model weights (**not committed** to git, see `.gitignore`
  in the repository root)
- `steering_wheel_01_classes.json` – class index → class name mapping (committed)

Which model is loaded is set by `model_name` and `model_version` in `app/core/config.py`.
