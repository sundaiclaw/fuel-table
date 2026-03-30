## ADDED Requirements

### Requirement: AI stop recommendation
The system SHALL provide an AI recommendation feature that suggests the best station for a selected goal.

#### Scenario: Ask AI for the best stop
- **WHEN** a user asks the AI advisor for help
- **THEN** the system sends the visible station data and user priorities to an LLM
- **AND** returns a recommended station plus a concise explanation.
