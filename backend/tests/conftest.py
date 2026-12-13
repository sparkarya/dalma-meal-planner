import os

import boto3
import pytest
from fastapi.testclient import TestClient
from moto import mock_aws

from app.llm import MockProvider
from app.main import app, provider_dep, store_dep
from app.models import PlanRequest
from app.store import DynamoStore, MemoryStore, table_definition


@pytest.fixture
def req():
    return PlanRequest(people=2, diet="vegetarian", weekly_budget_inr=3500, max_prep_minutes=45, seed=7)


@pytest.fixture
def client():
    app.dependency_overrides[provider_dep] = lambda: MockProvider()
    store = MemoryStore()
    app.dependency_overrides[store_dep] = lambda: store
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture
def dynamo_table():
    os.environ.setdefault("AWS_DEFAULT_REGION", "ap-south-1")
    os.environ.setdefault("AWS_ACCESS_KEY_ID", "test")
    os.environ.setdefault("AWS_SECRET_ACCESS_KEY", "test")
    with mock_aws():
        res = boto3.resource("dynamodb")
        res.create_table(**table_definition("plans-test"))
        yield DynamoStore(res.Table("plans-test"))
