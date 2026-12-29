# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Sources and views can use variables and expressions, counted from 1.
- New labels and file paths can use variables.
- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.
- The module no longer needs the Blackmagic Videohub module.
- Feedbacks use Companion's own button styles. Colours on existing buttons are kept.

### Fixed

- Route feedbacks and variables follow changes on the device.
- "Return to previous route" works.
- The SOLO, AUDIO and selected view variables stay up to date.

## [1.0.1]

- Updated the shared Videohub code.

## [1.0.0]

- First release.
