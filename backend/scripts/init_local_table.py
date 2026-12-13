"""Create the DynamoDB table in a local DynamoDB (docker-compose) instance."""
import os
import sys

import boto3
from botocore.exceptions import ClientError

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from app.store import table_definition

client = boto3.client("dynamodb", endpoint_url=os.getenv("DYNAMODB_ENDPOINT", "http://localhost:8001"))
name = os.getenv("TABLE_NAME", "dalma-plans")
try:
    client.create_table(**table_definition(name))
    print(f"created table {name}")
except ClientError as exc:
    if exc.response["Error"]["Code"] != "ResourceInUseException":
        raise
    print(f"table {name} already exists")
