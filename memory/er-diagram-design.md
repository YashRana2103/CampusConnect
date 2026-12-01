---
name: er-diagram-design
description: Design for the CampusConnect ER Diagram reflecting MS SQL Server structure
metadata:
  type: project
---

The ER Diagram for CampusConnect needs to clearly show entities, attributes, and relationships.
All relationships are one-to-many (ForeignKey) or One-to-One (Session/Request/Rating).

Entities to map:
- User (PK: id)
- Skill (PK: id)
- UserSkill (FKs: User, Skill)
- LearningRequest (FKs: User learner/mentor, Skill)
- Session (FK: LearningRequest)
- SessionImage (FK: Session, User)
- Rating (FK: Session)
- Message (FKs: User sender/recipient)
- Notification (FK: User)
- Report (FKs: User reporter/reported)

Reference: [[er-diagram-design]] analysis based on Django models.
**Why:** Needed for Chapter 8 (System Design) in the project report.
**How to apply:** Generate Mermaid code for this structure.
