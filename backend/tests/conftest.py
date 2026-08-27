import pytest
import os
import sys
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# Add backend directory to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.main import app
from app.database import Base, get_db
from app.models.user import User, UserRole
from app.core.security import get_password_hash, create_access_token
from app.services.demo_data_service import DemoDataService

# Test SQLite in-memory DB
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="session", autouse=True)
def init_test_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def db():
    connection = engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)

    yield session

    session.close()
    transaction.rollback()
    connection.close()

@pytest.fixture
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

@pytest.fixture
def test_users(db):
    admin = User(
        email="test_admin@firelens.org",
        hashed_password=get_password_hash("admin123"),
        full_name="Test Admin",
        role=UserRole.ADMIN.value,
        organization="FireLens Admin Team",
        is_active=True
    )
    ngo = User(
        email="test_ngo@firelens.org",
        hashed_password=get_password_hash("ngo123"),
        full_name="Test NGO Volunteer",
        role=UserRole.NGO.value,
        organization="Wildfire NGO Response",
        is_active=True
    )
    comm = User(
        email="test_community@firelens.org",
        hashed_password=get_password_hash("comm123"),
        full_name="Test Community Member",
        role=UserRole.COMMUNITY.value,
        organization="Village Panchayat",
        is_active=True
    )
    db.add_all([admin, ngo, comm])
    db.commit()
    db.refresh(admin)
    db.refresh(ngo)
    db.refresh(comm)

    admin_token = create_access_token(admin.id, admin.role)
    ngo_token = create_access_token(ngo.id, ngo.role)
    comm_token = create_access_token(comm.id, comm.role)

    return {
        "admin": admin,
        "ngo": ngo,
        "community": comm,
        "admin_token": admin_token,
        "ngo_token": ngo_token,
        "community_token": comm_token,
        "admin_headers": {"Authorization": f"Bearer {admin_token}"},
        "ngo_headers": {"Authorization": f"Bearer {ngo_token}"},
        "community_headers": {"Authorization": f"Bearer {comm_token}"}
    }

@pytest.fixture
def seeded_demo_incident(db):
    incident = DemoDataService.seed_demo_scenario(db)
    return incident
