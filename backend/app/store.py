"""Plan persistence: DynamoDB in AWS/local, in-memory when TABLE_NAME is unset."""
import json
import os
from typing import Protocol

GSI_NAME = "by_created"
GSI_PK = "PLAN"


class PlanStore(Protocol):
    def put(self, record: dict) -> None: ...
    def get(self, plan_id: str) -> dict | None: ...
    def list(self, limit: int = 20) -> list[dict]: ...
    def delete(self, plan_id: str) -> bool: ...


class MemoryStore:
    def __init__(self):
        self._items: dict[str, dict] = {}

    def put(self, record: dict) -> None:
        self._items[record["id"]] = record

    def get(self, plan_id: str) -> dict | None:
        return self._items.get(plan_id)

    def list(self, limit: int = 20) -> list[dict]:
        return sorted(self._items.values(), key=lambda r: r["created_at"], reverse=True)[:limit]

    def delete(self, plan_id: str) -> bool:
        return self._items.pop(plan_id, None) is not None


def table_definition(name: str) -> dict:
    """Single source of truth for the table shape (used by SAM docs, tests, local init)."""
    return {
        "TableName": name,
        "BillingMode": "PAY_PER_REQUEST",
        "AttributeDefinitions": [
            {"AttributeName": "id", "AttributeType": "S"},
            {"AttributeName": "gsi_pk", "AttributeType": "S"},
            {"AttributeName": "created_at", "AttributeType": "S"},
        ],
        "KeySchema": [{"AttributeName": "id", "KeyType": "HASH"}],
        "GlobalSecondaryIndexes": [{
            "IndexName": GSI_NAME,
            "KeySchema": [
                {"AttributeName": "gsi_pk", "KeyType": "HASH"},
                {"AttributeName": "created_at", "KeyType": "RANGE"},
            ],
            "Projection": {"ProjectionType": "ALL"},
        }],
    }


class DynamoStore:
    """The record body is stored as a JSON string, which avoids float/Decimal pitfalls."""

    def __init__(self, table):
        self._table = table

    def put(self, record: dict) -> None:
        self._table.put_item(Item={
            "id": record["id"],
            "gsi_pk": GSI_PK,
            "created_at": record["created_at"],
            "body": json.dumps(record),
        })

    def get(self, plan_id: str) -> dict | None:
        item = self._table.get_item(Key={"id": plan_id}).get("Item")
        return json.loads(item["body"]) if item else None

    def list(self, limit: int = 20) -> list[dict]:
        from boto3.dynamodb.conditions import Key

        resp = self._table.query(
            IndexName=GSI_NAME,
            KeyConditionExpression=Key("gsi_pk").eq(GSI_PK),
            ScanIndexForward=False,
            Limit=limit,
        )
        return [json.loads(i["body"]) for i in resp["Items"]]

    def delete(self, plan_id: str) -> bool:
        resp = self._table.delete_item(Key={"id": plan_id}, ReturnValues="ALL_OLD")
        return "Attributes" in resp


def get_store() -> PlanStore:
    table_name = os.getenv("TABLE_NAME")
    if not table_name:
        return MemoryStore()
    import boto3

    kwargs = {}
    if os.getenv("DYNAMODB_ENDPOINT"):
        kwargs["endpoint_url"] = os.environ["DYNAMODB_ENDPOINT"]
    return DynamoStore(boto3.resource("dynamodb", **kwargs).Table(table_name))
