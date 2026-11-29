# Fixtures of the Administrative interior and their Link

Status: resolved
Spec: ../spec.md
Blocked by: 04

## What to build

The Fixture templates of the room and the Link between them, on the Line engine of the Packhouse interior (ADR 0085, ADR 0093).

## Acceptance criteria

- [x] Templates in `assets/defs/fixtureTemplates`: Intake desk, Arrival tubes (straight, elbows, T that merges, T that splits, cross), Desk, Return tubes (same shapes), Archive. Motor, Gear and Shaft are reused for the Drive.
- [x] Two port media that never join: Arrival tube and Return tube; the Desk is the only bridge. The Archive accepts only Return tubes. The two kinds of tubes have different colours.
- [x] A Desk is Linked when an Intake desk reaches it through Arrival tubes and it reaches an Archive through Return tubes; several Desks work in parallel, a Desk never feeds another Desk.
- [x] The Intake desk and the Desk need Drive; a break or a broken Fixture unlinks everything downstream.
- [x] The tubes and the Desk wear like their Packhouse equivalents; a Technician repairs them.
- [x] Files travel in the tubes as a picture, never counted and never saved.
- [x] Tests on the Link: a Desk with no Intake, with no Archive, across a broken tube, two Desks in parallel.
