import requests
import sys
from datetime import datetime, timedelta
import json

class AcademicSystemTester:
    def __init__(self, base_url="https://804cf4d4-6a7a-4564-9b74-4080875e0760.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tokens = {}  # Store tokens for different users
        self.users = {}   # Store user data
        self.courses = {} # Store created courses
        self.assignments = {} # Store created assignments
        self.submissions = {} # Store created submissions
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error details: {error_detail}")
                except:
                    print(f"   Response text: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_api_root(self):
        """Test API root endpoint"""
        success, response = self.run_test("API Root", "GET", "", 200)
        return success

    def test_user_registration(self):
        """Test user registration for all roles"""
        test_users = [
            {"email": "student@demo.com", "password": "demo123", "full_name": "Demo Student", "role": "student"},
            {"email": "teacher@demo.com", "password": "demo123", "full_name": "Demo Teacher", "role": "teacher"},
            {"email": "admin@demo.com", "password": "demo123", "full_name": "Demo Admin", "role": "admin"}
        ]
        
        all_passed = True
        for user_data in test_users:
            success, response = self.run_test(
                f"Register {user_data['role']}",
                "POST",
                "register",
                200,
                data=user_data
            )
            if success and 'access_token' in response:
                self.tokens[user_data['role']] = response['access_token']
                self.users[user_data['role']] = response['user']
                print(f"   Token stored for {user_data['role']}")
            else:
                all_passed = False
        
        return all_passed

    def test_user_login(self):
        """Test user login for all roles"""
        test_logins = [
            {"email": "student@demo.com", "password": "demo123", "role": "student"},
            {"email": "teacher@demo.com", "password": "demo123", "role": "teacher"},
            {"email": "admin@demo.com", "password": "demo123", "role": "admin"}
        ]
        
        all_passed = True
        for login_data in test_logins:
            success, response = self.run_test(
                f"Login {login_data['role']}",
                "POST",
                "login",
                200,
                data={"email": login_data['email'], "password": login_data['password']}
            )
            if success and 'access_token' in response:
                # Update tokens in case registration didn't work
                self.tokens[login_data['role']] = response['access_token']
                self.users[login_data['role']] = response['user']
            else:
                all_passed = False
        
        return all_passed

    def test_get_current_user(self):
        """Test getting current user info for all roles"""
        all_passed = True
        for role in ['student', 'teacher', 'admin']:
            if role in self.tokens:
                success, response = self.run_test(
                    f"Get current user ({role})",
                    "GET",
                    "me",
                    200,
                    token=self.tokens[role]
                )
                if not success:
                    all_passed = False
            else:
                print(f"❌ No token available for {role}")
                all_passed = False
        
        return all_passed

    def test_course_creation(self):
        """Test course creation by teacher and admin"""
        course_data = {
            "title": "Introduction to Computer Science",
            "description": "A comprehensive course covering basic computer science concepts"
        }
        
        all_passed = True
        for role in ['teacher', 'admin']:
            if role in self.tokens:
                success, response = self.run_test(
                    f"Create course ({role})",
                    "POST",
                    "courses",
                    200,
                    data=course_data,
                    token=self.tokens[role]
                )
                if success and 'id' in response:
                    self.courses[f"{role}_course"] = response
                    print(f"   Course ID: {response['id']}")
                else:
                    all_passed = False
            else:
                print(f"❌ No token available for {role}")
                all_passed = False
        
        # Test that student cannot create course
        if 'student' in self.tokens:
            success, response = self.run_test(
                "Create course (student - should fail)",
                "POST",
                "courses",
                403,
                data=course_data,
                token=self.tokens['student']
            )
            if not success:
                all_passed = False
        
        return all_passed

    def test_course_enrollment(self):
        """Test student enrollment in courses"""
        if 'teacher_course' not in self.courses or 'student' not in self.tokens:
            print("❌ Prerequisites not met for enrollment test")
            return False
        
        course_id = self.courses['teacher_course']['id']
        success, response = self.run_test(
            "Student enroll in course",
            "POST",
            f"courses/{course_id}/enroll",
            200,
            token=self.tokens['student']
        )
        
        return success

    def test_get_courses(self):
        """Test getting courses for different roles"""
        all_passed = True
        for role in ['student', 'teacher', 'admin']:
            if role in self.tokens:
                success, response = self.run_test(
                    f"Get courses ({role})",
                    "GET",
                    "courses",
                    200,
                    token=self.tokens[role]
                )
                if success:
                    print(f"   {role} can see {len(response)} courses")
                else:
                    all_passed = False
            else:
                all_passed = False
        
        return all_passed

    def test_assignment_creation(self):
        """Test assignment creation by teacher"""
        if 'teacher_course' not in self.courses or 'teacher' not in self.tokens:
            print("❌ Prerequisites not met for assignment creation test")
            return False
        
        assignment_data = {
            "title": "Programming Assignment 1",
            "description": "Write a simple Python program",
            "course_id": self.courses['teacher_course']['id'],
            "due_date": (datetime.utcnow() + timedelta(days=7)).isoformat(),
            "max_score": 100
        }
        
        success, response = self.run_test(
            "Create assignment (teacher)",
            "POST",
            "assignments",
            200,
            data=assignment_data,
            token=self.tokens['teacher']
        )
        
        if success and 'id' in response:
            self.assignments['teacher_assignment'] = response
            print(f"   Assignment ID: {response['id']}")
        
        return success

    def test_get_assignments(self):
        """Test getting assignments for different roles"""
        all_passed = True
        for role in ['student', 'teacher', 'admin']:
            if role in self.tokens:
                success, response = self.run_test(
                    f"Get assignments ({role})",
                    "GET",
                    "assignments",
                    200,
                    token=self.tokens[role]
                )
                if success:
                    print(f"   {role} can see {len(response)} assignments")
                else:
                    all_passed = False
            else:
                all_passed = False
        
        return all_passed

    def test_assignment_submission(self):
        """Test assignment submission by student"""
        if 'teacher_assignment' not in self.assignments or 'student' not in self.tokens:
            print("❌ Prerequisites not met for submission test")
            return False
        
        submission_data = {
            "assignment_id": self.assignments['teacher_assignment']['id'],
            "content": "print('Hello, World!')\n# This is my solution to the programming assignment"
        }
        
        success, response = self.run_test(
            "Submit assignment (student)",
            "POST",
            "submissions",
            200,
            data=submission_data,
            token=self.tokens['student']
        )
        
        if success and 'id' in response:
            self.submissions['student_submission'] = response
            print(f"   Submission ID: {response['id']}")
        
        return success

    def test_get_submissions(self):
        """Test getting submissions for different roles"""
        all_passed = True
        for role in ['student', 'teacher', 'admin']:
            if role in self.tokens:
                success, response = self.run_test(
                    f"Get submissions ({role})",
                    "GET",
                    "submissions",
                    200,
                    token=self.tokens[role]
                )
                if success:
                    print(f"   {role} can see {len(response)} submissions")
                else:
                    all_passed = False
            else:
                all_passed = False
        
        return all_passed

    def test_grade_submission(self):
        """Test grading submission by teacher"""
        if 'student_submission' not in self.submissions or 'teacher' not in self.tokens:
            print("❌ Prerequisites not met for grading test")
            return False
        
        grade_data = {
            "submission_id": self.submissions['student_submission']['id'],
            "score": 85,
            "feedback": "Good work! Consider adding more comments to your code."
        }
        
        submission_id = self.submissions['student_submission']['id']
        success, response = self.run_test(
            "Grade submission (teacher)",
            "POST",
            f"submissions/{submission_id}/grade",
            200,
            data=grade_data,
            token=self.tokens['teacher']
        )
        
        return success

    def test_dashboard_stats(self):
        """Test dashboard statistics for all roles"""
        all_passed = True
        for role in ['student', 'teacher', 'admin']:
            if role in self.tokens:
                success, response = self.run_test(
                    f"Get dashboard stats ({role})",
                    "GET",
                    "dashboard/stats",
                    200,
                    token=self.tokens[role]
                )
                if success:
                    print(f"   {role} stats: {response}")
                else:
                    all_passed = False
            else:
                all_passed = False
        
        return all_passed

def main():
    print("🚀 Starting Academic Management System API Tests")
    print("=" * 60)
    
    tester = AcademicSystemTester()
    
    # Run all tests in sequence
    test_results = []
    
    test_results.append(("API Root", tester.test_api_root()))
    test_results.append(("User Registration", tester.test_user_registration()))
    test_results.append(("User Login", tester.test_user_login()))
    test_results.append(("Get Current User", tester.test_get_current_user()))
    test_results.append(("Course Creation", tester.test_course_creation()))
    test_results.append(("Course Enrollment", tester.test_course_enrollment()))
    test_results.append(("Get Courses", tester.test_get_courses()))
    test_results.append(("Assignment Creation", tester.test_assignment_creation()))
    test_results.append(("Get Assignments", tester.test_get_assignments()))
    test_results.append(("Assignment Submission", tester.test_assignment_submission()))
    test_results.append(("Get Submissions", tester.test_get_submissions()))
    test_results.append(("Grade Submission", tester.test_grade_submission()))
    test_results.append(("Dashboard Stats", tester.test_dashboard_stats()))
    
    # Print final results
    print("\n" + "=" * 60)
    print("📊 FINAL TEST RESULTS")
    print("=" * 60)
    
    for test_name, result in test_results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name:<25} {status}")
    
    print(f"\nOverall: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Please check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())