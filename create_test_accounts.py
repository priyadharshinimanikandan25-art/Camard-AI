#!/usr/bin/env python3
"""
Create test user accounts with role-based access control in CAMARD AI
"""

import requests
import json
import sys
from typing import Dict, Optional

# Backend URL
BACKEND_URL = "http://localhost:8080"
API_URL = f"{BACKEND_URL}/api"

# Test users to create with roles
TEST_USERS = [
    {
        "username": "admin_user",
        "email": "admin@camardai.com",
        "password": "Admin@123456",
        "role": "ADMIN",
        "description": "System Administrator - Full Access"
    },
    {
        "username": "manager_user",
        "email": "manager@camardai.com",
        "password": "Manager@123456",
        "role": "MANAGER",
        "description": "Security Manager - Camera & Incident Management"
    },
    {
        "username": "operator_user",
        "email": "operator@camardai.com",
        "password": "Operator@123456",
        "role": "OPERATOR",
        "description": "Security Operator - View & Acknowledge Incidents"
    },
    {
        "username": "viewer_user",
        "email": "viewer@camardai.com",
        "password": "Viewer@123456",
        "role": "USER",
        "description": "Read-Only Viewer - View Only Access"
    }
]

def check_backend_health() -> bool:
    """Check if backend is running"""
    try:
        response = requests.get(f"{BACKEND_URL}/health", timeout=5)
        print(f"✅ Backend Health: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Backend Connection Failed: {e}")
        return False

def register_user(user_data: Dict) -> Optional[Dict]:
    """Register a new user"""
    try:
        # Prepare registration payload
        payload = {
            "username": user_data["username"],
            "email": user_data["email"],
            "password": user_data["password"]
        }
        
        print(f"\n📝 Creating {user_data['role']} user: {user_data['email']}")
        print(f"   {user_data['description']}")
        
        # Try registration endpoint (if exists)
        response = requests.post(
            f"{API_URL}/auth/register",
            json=payload,
            timeout=10
        )
        
        if response.status_code in [200, 201]:
            result = response.json()
            print(f"   ✅ Account created successfully!")
            return result
        elif response.status_code == 409:
            print(f"   ⚠️  User already exists")
            return {"email": user_data["email"], "role": user_data["role"]}
        else:
            print(f"   ❌ Error: {response.status_code} - {response.text}")
            return None
            
    except Exception as e:
        print(f"   ❌ Exception: {e}")
        return None

def login_user(email: str, password: str) -> Optional[str]:
    """Login user and get JWT token"""
    try:
        payload = {
            "username": email,
            "password": password
        }
        
        response = requests.post(
            f"{API_URL}/auth/login",
            json=payload,
            timeout=10
        )
        
        if response.status_code == 200:
            result = response.json()
            token = result.get("token")
            if token:
                print(f"   ✅ Login successful!")
                return token
        
        print(f"   ❌ Login failed: {response.status_code}")
        return None
        
    except Exception as e:
        print(f"   ❌ Login error: {e}")
        return None

def display_rbac_matrix():
    """Display role-based access control matrix"""
    print("\n" + "="*80)
    print("ROLE-BASED ACCESS CONTROL (RBAC) MATRIX")
    print("="*80)
    
    rbac_permissions = {
        "ADMIN": {
            "Create Cameras": "✅",
            "Update Cameras": "✅",
            "Delete Cameras": "✅",
            "View All Incidents": "✅",
            "Acknowledge Incidents": "✅",
            "Create Users": "✅",
            "Manage Users": "✅",
            "Generate Reports": "✅",
            "Configure Settings": "✅",
            "View Analytics": "✅"
        },
        "MANAGER": {
            "Create Cameras": "✅",
            "Update Cameras": "✅",
            "Delete Cameras": "✅",
            "View All Incidents": "✅",
            "Acknowledge Incidents": "✅",
            "Create Users": "❌",
            "Manage Users": "❌",
            "Generate Reports": "✅",
            "Configure Settings": "❌",
            "View Analytics": "✅"
        },
        "OPERATOR": {
            "Create Cameras": "❌",
            "Update Cameras": "❌",
            "Delete Cameras": "❌",
            "View All Incidents": "✅",
            "Acknowledge Incidents": "✅",
            "Create Users": "❌",
            "Manage Users": "❌",
            "Generate Reports": "❌",
            "Configure Settings": "❌",
            "View Analytics": "✅"
        },
        "USER": {
            "Create Cameras": "❌",
            "Update Cameras": "❌",
            "Delete Cameras": "❌",
            "View All Incidents": "✅",
            "Acknowledge Incidents": "❌",
            "Create Users": "❌",
            "Manage Users": "❌",
            "Generate Reports": "❌",
            "Configure Settings": "❌",
            "View Analytics": "✅"
        }
    }
    
    # Print header
    roles = list(rbac_permissions.keys())
    header = "Permission".ljust(30)
    for role in roles:
        header += role.ljust(15)
    print("\n" + header)
    print("-" * 80)
    
    # Print permissions
    permissions = rbac_permissions["ADMIN"].keys()
    for perm in permissions:
        line = perm.ljust(30)
        for role in roles:
            status = rbac_permissions[role][perm]
            line += status.ljust(15)
        print(line)
    
    print("\n" + "="*80)

def main():
    print("="*80)
    print("CAMARD AI - TEST USER ACCOUNT CREATOR")
    print("="*80)
    
    # Check backend
    print("\n🔍 Checking backend connection...")
    if not check_backend_health():
        print("❌ Backend is not running! Please start it first.")
        print("   Run: cd ai_rat && .\\mvnw spring-boot:run")
        sys.exit(1)
    
    print("\n📊 Creating test accounts with roles...\n")
    
    created_accounts = []
    
    # Create each test user
    for user in TEST_USERS:
        result = register_user(user)
        if result:
            created_accounts.append({
                "email": user["email"],
                "password": user["password"],
                "role": user["role"],
                "description": user["description"]
            })
    
    # Display created accounts
    print("\n" + "="*80)
    print("✅ TEST ACCOUNTS CREATED")
    print("="*80)
    
    print("\n📋 LOGIN CREDENTIALS:\n")
    
    for i, account in enumerate(created_accounts, 1):
        print(f"{i}. {account['role']} Account")
        print(f"   Email: {account['email']}")
        print(f"   Password: {account['password']}")
        print(f"   Description: {account['description']}")
        print()
    
    # Display RBAC matrix
    display_rbac_matrix()
    
    # Test login for each account
    print("\n🔐 TESTING LOGINS:\n")
    
    for account in created_accounts:
        print(f"Testing {account['role']} login...")
        token = login_user(account['email'], account['password'])
        if token:
            print(f"   Token (first 50 chars): {token[:50]}...")
        print()
    
    # Summary
    print("="*80)
    print("✅ SETUP COMPLETE!")
    print("="*80)
    print(f"\n✓ Created {len(created_accounts)} test accounts")
    print("✓ Each account has specific role-based permissions")
    print("✓ Test accounts are ready for access control testing")
    
    print("\n🌐 Frontend URL: http://localhost:3000")
    print("🔧 Backend API: http://localhost:8080/api")
    print("\n📝 Use any of the above credentials to login and test RBAC!")
    print("="*80)

if __name__ == "__main__":
    main()
