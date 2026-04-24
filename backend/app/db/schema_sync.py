from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine


def sync_interactions_table(engine: Engine) -> None:
    inspector = inspect(engine)
    if "interactions" not in inspector.get_table_names():
        return

    existing_columns = {column["name"] for column in inspector.get_columns("interactions")}
    statements: list[str] = []

    if "specialty" not in existing_columns:
        statements.append("ALTER TABLE interactions ADD COLUMN specialty VARCHAR(255)")
    if "interaction_type" not in existing_columns:
        statements.append("ALTER TABLE interactions ADD COLUMN interaction_type VARCHAR(100)")
    if "interaction_datetime" not in existing_columns:
        statements.append("ALTER TABLE interactions ADD COLUMN interaction_datetime TIMESTAMP")
    if "follow_up_date" not in existing_columns:
        statements.append("ALTER TABLE interactions ADD COLUMN follow_up_date DATE")
    if "attachments" not in existing_columns:
        statements.append("ALTER TABLE interactions ADD COLUMN attachments JSON NOT NULL DEFAULT '[]'")

    if not statements:
        return

    with engine.begin() as connection:
        for statement in statements:
            connection.execute(text(statement))
