import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { GraduationCap } from 'lucide-react';

const LoginPage = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState('student');
  const [isLogin, setIsLogin] = useState(true);

  // Student Form
  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    rollNo: '',
    password: '',
  });

  // Admin Form
  const [adminForm, setAdminForm] = useState({
    email: '',
    password: '',
  });

  const handleStudentLogin = async (e) => {
    e.preventDefault();

    if (!studentForm.email || !studentForm.password) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      const response = await axios.post('/student/login', {
        email: studentForm.email,
        password: studentForm.password,
      });

      toast.success('Login successful!');
      onLogin(response.data.token, response.data.role, response.data.user);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    }
  };

  const handleStudentRegister = async (e) => {
    e.preventDefault();

    if (!studentForm.name || !studentForm.email || !studentForm.rollNo || !studentForm.password) {
      toast.error('Please fill all fields');
      return;
    }

    if (studentForm.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      const response = await axios.post('/student/register', studentForm);
      toast.success('Registration successful!');
      onLogin(response.data.token, response.data.role, response.data.user);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();

    if (!adminForm.email || !adminForm.password) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      const response = await axios.post('/admin/login', {
        email: adminForm.email,
        password: adminForm.password,
      });

      toast.success('Admin login successful!');
      onLogin(response.data.token, response.data.role, response.data.user);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Admin login failed');
    }
  };

  return (
    <div className="auth-container" data-testid="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <GraduationCap size={32} color="white" />
          </div>
          <h1 className="auth-title">College Notify</h1>
          <p className="auth-subtitle">Stay updated with college announcements</p>
        </div>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${activeTab === 'student' ? 'active' : ''}`}
            onClick={() => setActiveTab('student')}
            data-testid="student-tab"
          >
            Student
          </button>
          <button
            className={`auth-tab ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
            data-testid="admin-tab"
          >
            Admin
          </button>
        </div>

        {activeTab === 'student' ? (
          <div>
            <div className="auth-tabs" style={{ marginBottom: '20px' }}>
              <button
                className={`auth-tab ${isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(true)}
                data-testid="login-toggle"
              >
                Login
              </button>
              <button
                className={`auth-tab ${!isLogin ? 'active' : ''}`}
                onClick={() => setIsLogin(false)}
                data-testid="register-toggle"
              >
                Register
              </button>
            </div>

            <form onSubmit={isLogin ? handleStudentLogin : handleStudentRegister}>
              {!isLogin && (
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                    data-testid="student-name-input"
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="Enter your email"
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  data-testid="student-email-input"
                />
              </div>

              {!isLogin && (
                <div className="form-group">
                  <label className="form-label">Roll Number</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter your roll number"
                    value={studentForm.rollNo}
                    onChange={(e) => setStudentForm({ ...studentForm, rollNo: e.target.value })}
                    data-testid="student-rollno-input"
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={studentForm.password}
                  onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                  data-testid="student-password-input"
                />
              </div>

              <button type="submit" className="submit-btn" data-testid="student-submit-btn">
                {isLogin ? 'Login' : 'Register'}
              </button>
            </form>
          </div>
        ) : (
          <form onSubmit={handleAdminLogin}>
            <div className="form-group">
              <label className="form-label">Admin Email</label>
              <input
                type="email"
                className="form-input"
                placeholder="Enter admin email"
                value={adminForm.email}
                onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                data-testid="admin-email-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter password"
                value={adminForm.password}
                onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                data-testid="admin-password-input"
              />
            </div>

            <button type="submit" className="submit-btn" data-testid="admin-submit-btn">
              Admin Login
            </button>

            <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '12px', color: '#64748b' }}>
              Default: admin@college.com / admin123
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default LoginPage;