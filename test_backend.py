"""
Quick verification script to test FastAPI backend endpoints
"""
import requests
import sys

BASE_URL = "http://localhost:8000"

def test_backend():
    print("1. Testing /api/health ...")
    try:
        r = requests.get(f"{BASE_URL}/api/health")
        print("Health status:", r.status_code, r.json())
    except Exception as e:
        print("Backend not running yet or error:", e)
        return

    print("\n2. Testing /api/roles ...")
    try:
        r = requests.get(f"{BASE_URL}/api/roles")
        roles = r.json().get("roles", {})
        print(f"Roles loaded successfully ({len(roles)} roles available):")
        for role, skills in list(roles.items())[:3]:
            print(f" - {role}: {len(skills)} skills")
    except Exception as e:
        print("Error fetching roles:", e)

if __name__ == "__main__":
    test_backend()
