# Signature Web Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0] - 2026-06-22
### Changed (BREAKING)
- The widget now binds to the **data-view context object** instead of a list data source. Place it inside a Data View over the object that has the Base64 attribute. The data view may use a microflow as its source — data-view objects are editable, whereas list-datasource (e.g. datasource-microflow) objects are read-only, which is what previously made saving impossible.
- **Removed the `Save mode` property and the in-widget `mx.data.saveDocument` path entirely.** The widget no longer stores the image document itself. It writes the signature as raw base64 into the (now required) Base64 attribute and runs the On save action, which persists/commits server-side (e.g. a microflow that decodes the base64 with 'Apply entity access' = No). This matches how the standard Mendix signature widgets work and removes any need for client-side write access to System.Image.
- `Base64 attribute` is now **required**; the `On save` action is the only persistence path (a warning is shown if it is missing).

### Migration from 1.x
- Wrap the widget in a Data View bound to the signature object (your existing datasource microflow can become the data view's source).
- Re-map the widget's properties — they now bind to the data-view object, not a list item.
- Move persistence into the On save microflow (decode base64 -> image, commit). See `docs/SignatureWeb_Persistence.md`.

## [1.2.0] - 2026-06-22
### Added
- New **Save mode** property (Save category). In **Delegate to action (base64)** mode the widget no longer calls `mx.data.saveDocument`; it writes the signature as raw base64 into the Base64 attribute and runs the On save action, leaving persistence to a microflow/nanoflow. This removes the requirement that the end user has client-side write access to System.Image / the file document. The default mode (**Image document**) preserves the previous behavior, so existing pages are unaffected.
- Configuration warnings shown in the client when Delegate mode is selected without a Base64 attribute **or** without an On save action configured (in delegate mode the action is the only persistence path).

### Changed
- In delegate mode the Base64 attribute now receives **raw base64** (the `data:image/png;base64,` prefix is stripped client-side), so the On save action can decode it directly without prefix handling. (Image-document mode still stores the full data URL as before.)
- In delegate mode, if the Base64 attribute cannot be written at runtime (read-only / not yet available), the widget now surfaces an error and does **not** run the On save action, instead of silently reporting success.

### Fixed
- Corrected an invalid XML declaration (`version="1.0.9"`) in `Signature.xml`.

## [1.1.0] - 2026-01-29
### Changed
- Renamed widget/package to Signature Web.

## [1.0.7] - 2025-01-15

### Changed

- We updated the light and dark icons and tiles for the widget.

### Fixed

- We fixed an issue where the widget was failing to save signatures on Hybrid apps.
