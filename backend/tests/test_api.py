"""Checks for the FitFlow server. Run:  .venv\\Scripts\\python -m pytest"""

import os
import tempfile

# Use a throwaway SQLite file, never the real database.
_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["SECRET_KEY"] = "test-secret-that-is-long-enough-for-hs256-signing"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture()
def client():
    with TestClient(app) as c:
        yield c


def signup(client, email="a@example.com", password="correct horse"):
    r = client.post("/api/register", json={"email": email, "password": password, "name": "A"})
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


def test_health(client):
    assert client.get("/api/health").json() == {"ok": True}


def test_register_login_me(client):
    h = signup(client, "Person@Example.com")
    assert client.get("/api/me", headers=h).json()["email"] == "person@example.com"
    r = client.post("/api/login", json={"email": "PERSON@example.com", "password": "correct horse"})
    assert r.status_code == 200 and r.json()["token"]


def test_duplicate_email(client):
    signup(client, "dup@example.com")
    r = client.post("/api/register", json={"email": "dup@example.com", "password": "another one"})
    assert r.status_code == 409


def test_bad_logins(client):
    signup(client, "b@example.com")
    assert client.post("/api/login", json={"email": "b@example.com", "password": "wrong pass"}).status_code == 401
    assert client.post("/api/login", json={"email": "nobody@example.com", "password": "wrong pass"}).status_code == 401


def test_validation(client):
    assert client.post("/api/register", json={"email": "not-an-email", "password": "longenough"}).status_code == 422
    assert client.post("/api/register", json={"email": "c@example.com", "password": "short"}).status_code == 422


def test_auth_required(client):
    assert client.get("/api/me").status_code == 401
    assert client.get("/api/data", headers={"Authorization": "Bearer nonsense"}).status_code == 401


def test_backup_versions_and_conflicts(client):
    h = signup(client, "d@example.com")
    assert client.get("/api/data", headers=h).json()["version"] == 0

    state = {"profile": {"name": "D", "aiKey": "sk-ant-secret"}, "days": {"2026-12-23": {"water": 500}}}
    r = client.put("/api/data", headers=h, json={"data": state, "base_version": 0})
    assert r.status_code == 200 and r.json()["version"] == 1

    saved = client.get("/api/data", headers=h).json()
    assert saved["data"]["days"]["2026-12-23"]["water"] == 500
    assert "aiKey" not in saved["data"]["profile"]  # key is never stored

    # A second device that still thinks version is 0 must not overwrite.
    r = client.put("/api/data", headers=h, json={"data": {"days": {}}, "base_version": 0})
    assert r.status_code == 409 and r.json()["detail"]["version"] == 1

    assert client.put("/api/data", headers=h, json={"data": state, "base_version": 1}).json()["version"] == 2


def test_users_cannot_see_each_other(client):
    h1 = signup(client, "e@example.com")
    h2 = signup(client, "f@example.com")
    client.put("/api/data", headers=h1, json={"data": {"secret": 1}, "base_version": 0})
    assert client.get("/api/data", headers=h2).json()["data"] is None


def test_delete_account(client):
    h = signup(client, "g@example.com")
    client.put("/api/data", headers=h, json={"data": {"x": 1}, "base_version": 0})
    assert client.delete("/api/me", headers=h).status_code == 204
    assert client.get("/api/me", headers=h).status_code == 401
    assert client.post("/api/login", json={"email": "g@example.com", "password": "correct horse"}).status_code == 401
