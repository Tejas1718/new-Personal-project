import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { GraduationCap, Calendar, LogOut, User, Mail } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

const StudentDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [notices, setNotices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    message: '',
  });

  useEffect(() => {
    fetchCategories();
    fetchNotices();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/categories');
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const url = selectedCategory === 'All' ? '/notices' : `/notices?category=${selectedCategory}`;
      const response = await axios.get(url);
      setNotices(response.data);
    } catch (error) {
      toast.error('Failed to fetch notices');
    } finally {
      setLoading(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();

    if (!contactForm.message) {
      toast.error('Please enter a message');
      return;
    }

    try {
      await axios.post('/contact', contactForm);
      toast.success('Message sent to admin successfully!');
      setContactOpen(false);
      setContactForm({ ...contactForm, message: '' });
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="dashboard-container" data-testid="student-dashboard">
      <div className="dashboard-header">
        <div className="header-left">
          <div className="dashboard-logo">
            <GraduationCap size={24} />
          </div>
          <h1 className="dashboard-title">College Notify</h1>
        </div>

        <div className="header-right">
          <Dialog open={contactOpen} onOpenChange={setContactOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="contact-admin-btn">
                <Mail size={16} style={{ marginRight: '8px' }} />
                Contact Admin
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Contact Administrator</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="form-label">Name</label>
                  <Input
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    readOnly
                    data-testid="contact-name-input"
                  />
                </div>
                <div>
                  <label className="form-label">Email</label>
                  <Input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    readOnly
                    data-testid="contact-email-input"
                  />
                </div>
                <div>
                  <label className="form-label">Message</label>
                  <Textarea
                    placeholder="Type your message here..."
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    rows={5}
                    data-testid="contact-message-input"
                  />
                </div>
                <Button type="submit" className="w-full" data-testid="send-message-btn">
                  Send Message
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <div className="user-info">
            <div className="user-avatar">
              <User size={20} />
            </div>
            <div className="user-details">
              <h4>{user?.name}</h4>
              <p>{user?.rollNo}</p>
            </div>
          </div>

          <button className="logout-btn" onClick={onLogout} data-testid="logout-btn">
            <LogOut size={16} style={{ marginRight: '8px', display: 'inline' }} />
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        <div>
          <h2 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '12px', color: '#1a1a2e' }}>
            Browse Notices
          </h2>
          <p style={{ color: '#64748b', fontSize: '16px', marginBottom: '24px' }}>
            Stay informed about the latest college announcements and events
          </p>
        </div>

        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
              data-testid={`category-${category.toLowerCase()}`}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
            Loading notices...
          </div>
        ) : notices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📢</div>
            <h3>No notices found</h3>
            <p>There are currently no notices in this category</p>
          </div>
        ) : (
          <div className="notices-grid">
            {notices.map((notice) => (
              <div
                key={notice.id}
                className="notice-card"
                onClick={() => navigate(`/notice/${notice.id}`)}
                data-testid={`notice-card-${notice.id}`}
              >
                {notice.imageUrl && (
                  <img src={notice.imageUrl} alt={notice.title} className="notice-image" />
                )}
                {!notice.imageUrl && <div className="notice-image" />}
                <div className="notice-content">
                  <span className="notice-category">{notice.category}</span>
                  <h3 className="notice-title">{notice.title}</h3>
                  <p className="notice-description">{notice.description}</p>
                  <div className="notice-footer">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={14} />
                      <span>{formatDate(notice.startDate)}</span>
                    </div>
                    <span>→</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={14} />
                      <span>{formatDate(notice.endDate)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;