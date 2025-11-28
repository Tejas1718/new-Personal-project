import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, GraduationCap, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NoticeDetail = ({ user, userRole, onLogout }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNoticeDetail();
  }, [id]);

  const fetchNoticeDetail = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/notices/${id}`);
      setNotice(response.data);
    } catch (error) {
      toast.error('Failed to fetch notice details');
      navigate(userRole === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const formatTimestamp = (dateString) => {
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div style={{ textAlign: 'center', padding: '100px 20px', color: '#64748b' }}>
          Loading notice details...
        </div>
      </div>
    );
  }

  if (!notice) {
    return null;
  }

  return (
    <div className="dashboard-container" data-testid="notice-detail-page">
      <div className="dashboard-header">
        <div className="header-left">
          <div className="dashboard-logo">
            <GraduationCap size={24} />
          </div>
          <h1 className="dashboard-title">College Notify</h1>
        </div>
      </div>

      <div className="dashboard-content" style={{ maxWidth: '900px' }}>
        <Button
          variant="outline"
          onClick={() => navigate(userRole === 'admin' ? '/admin/dashboard' : '/student/dashboard')}
          style={{ marginBottom: '24px' }}
          data-testid="back-to-dashboard-btn"
        >
          <ArrowLeft size={16} style={{ marginRight: '8px' }} />
          Back to Dashboard
        </Button>

        <div style={{ background: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)' }}>
          {notice.imageUrl && (
            <img
              src={notice.imageUrl}
              alt={notice.title}
              style={{ width: '100%', height: '400px', objectFit: 'cover' }}
              data-testid="notice-detail-image"
            />
          )}

          <div style={{ padding: '40px' }}>
            <div style={{ marginBottom: '20px' }}>
              <span
                style={{
                  display: 'inline-block',
                  padding: '8px 16px',
                  background: 'rgba(102, 126, 234, 0.1)',
                  color: '#667eea',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                }}
                data-testid="notice-detail-category"
              >
                {notice.category}
              </span>
            </div>

            <h1
              style={{
                fontSize: '36px',
                fontWeight: '700',
                color: '#1a1a2e',
                marginBottom: '16px',
                lineHeight: '1.3',
              }}
              data-testid="notice-detail-title"
            >
              {notice.title}
            </h1>

            <div
              style={{
                display: 'flex',
                gap: '24px',
                paddingBottom: '24px',
                marginBottom: '24px',
                borderBottom: '2px solid #e2e8f0',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                <Calendar size={18} />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8' }}>Start Date</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1a1a2e' }}>{formatDate(notice.startDate)}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                <Calendar size={18} />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8' }}>End Date</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1a1a2e' }}>{formatDate(notice.endDate)}</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                <Clock size={18} />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8' }}>Posted</div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1a1a2e' }}>{formatTimestamp(notice.timestamp)}</div>
                </div>
              </div>
            </div>

            <div
              style={{
                fontSize: '16px',
                lineHeight: '1.8',
                color: '#334155',
                whiteSpace: 'pre-wrap',
              }}
              data-testid="notice-detail-description"
            >
              {notice.description}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoticeDetail;