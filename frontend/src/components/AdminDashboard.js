import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { GraduationCap, Plus, Calendar, LogOut, Pencil, Trash2, Shield } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const AdminDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [notices, setNotices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, noticeId: null });

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    description: '',
    category: '',
    startDate: '',
    endDate: '',
    imageUrl: '',
  });

  useEffect(() => {
    fetchCategories();
    fetchNotices();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/categories');
      setCategories(response.data.categories.filter((cat) => cat !== 'All'));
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

  const resetForm = () => {
    setNoticeForm({
      title: '',
      description: '',
      category: '',
      startDate: '',
      endDate: '',
      imageUrl: '',
    });
    setEditingNotice(null);
  };

  const handleAddNotice = () => {
    resetForm();
    setDialogOpen(true);
  };

  const handleEditNotice = (notice) => {
    setEditingNotice(notice);
    setNoticeForm({
      title: notice.title,
      description: notice.description,
      category: notice.category,
      startDate: notice.startDate,
      endDate: notice.endDate,
      imageUrl: notice.imageUrl || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!noticeForm.title || !noticeForm.description || !noticeForm.category || !noticeForm.startDate || !noticeForm.endDate) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      if (editingNotice) {
        await axios.put(`/notices/${editingNotice.id}`, noticeForm);
        toast.success('Notice updated successfully!');
      } else {
        await axios.post('/notices', noticeForm);
        toast.success('Notice created successfully!');
      }

      setDialogOpen(false);
      resetForm();
      fetchNotices();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Operation failed');
    }
  };

  const handleDeleteNotice = async () => {
    try {
      await axios.delete(`/notices/${deleteDialog.noticeId}`);
      toast.success('Notice deleted successfully!');
      setDeleteDialog({ open: false, noticeId: null });
      fetchNotices();
    } catch (error) {
      toast.error('Failed to delete notice');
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
    <div className="dashboard-container" data-testid="admin-dashboard">
      <div className="dashboard-header">
        <div className="header-left">
          <div className="dashboard-logo">
            <GraduationCap size={24} />
          </div>
          <h1 className="dashboard-title">Admin Panel</h1>
        </div>

        <div className="header-right">
          <div className="user-info">
            <div className="user-avatar">
              <Shield size={20} />
            </div>
            <div className="user-details">
              <h4>Administrator</h4>
              <p>{user?.email}</p>
            </div>
          </div>

          <button className="logout-btn" onClick={onLogout} data-testid="admin-logout-btn">
            <LogOut size={16} style={{ marginRight: '8px', display: 'inline' }} />
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '32px', fontWeight: '700', marginBottom: '8px', color: '#1a1a2e' }}>
              Manage Notices
            </h2>
            <p style={{ color: '#64748b', fontSize: '16px' }}>Create, edit, and delete college notices</p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleAddNotice} data-testid="add-notice-btn">
                <Plus size={18} style={{ marginRight: '8px' }} />
                Add New Notice
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingNotice ? 'Edit Notice' : 'Create New Notice'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="form-label">Title *</label>
                  <Input
                    placeholder="Enter notice title"
                    value={noticeForm.title}
                    onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                    data-testid="notice-title-input"
                  />
                </div>

                <div>
                  <label className="form-label">Category *</label>
                  <Select value={noticeForm.category} onValueChange={(value) => setNoticeForm({ ...noticeForm, category: value })}>
                    <SelectTrigger data-testid="notice-category-select">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="form-label">Description *</label>
                  <Textarea
                    placeholder="Enter notice description"
                    value={noticeForm.description}
                    onChange={(e) => setNoticeForm({ ...noticeForm, description: e.target.value })}
                    rows={5}
                    data-testid="notice-description-input"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label className="form-label">Start Date *</label>
                    <Input
                      type="date"
                      value={noticeForm.startDate}
                      onChange={(e) => setNoticeForm({ ...noticeForm, startDate: e.target.value })}
                      data-testid="notice-start-date-input"
                    />
                  </div>
                  <div>
                    <label className="form-label">End Date *</label>
                    <Input
                      type="date"
                      value={noticeForm.endDate}
                      onChange={(e) => setNoticeForm({ ...noticeForm, endDate: e.target.value })}
                      data-testid="notice-end-date-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Image URL (Optional)</label>
                  <Input
                    type="url"
                    placeholder="https://example.com/image.jpg"
                    value={noticeForm.imageUrl}
                    onChange={(e) => setNoticeForm({ ...noticeForm, imageUrl: e.target.value })}
                    data-testid="notice-image-url-input"
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" data-testid="submit-notice-btn">
                    {editingNotice ? 'Update Notice' : 'Create Notice'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="category-filters">
          {['All', ...categories].map((category) => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
              data-testid={`admin-category-${category.toLowerCase()}`}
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
            <p>Click "Add New Notice" to create your first notice</p>
          </div>
        ) : (
          <div className="notices-grid">
            {notices.map((notice) => (
              <div key={notice.id} className="notice-card" data-testid={`admin-notice-card-${notice.id}`}>
                {notice.imageUrl && <img src={notice.imageUrl} alt={notice.title} className="notice-image" />}
                {!notice.imageUrl && <div className="notice-image" />}
                <div className="notice-content">
                  <span className="notice-category">{notice.category}</span>
                  <h3 className="notice-title">{notice.title}</h3>
                  <p className="notice-description">{notice.description}</p>
                  <div className="notice-footer">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                      <Calendar size={14} />
                      <span>
                        {formatDate(notice.startDate)} - {formatDate(notice.endDate)}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEditNotice(notice)}
                      data-testid={`edit-notice-${notice.id}`}
                    >
                      <Pencil size={14} style={{ marginRight: '6px' }} />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                      onClick={() => setDeleteDialog({ open: true, noticeId: notice.id })}
                      data-testid={`delete-notice-${notice.id}`}
                    >
                      <Trash2 size={14} style={{ marginRight: '6px' }} />
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, noticeId: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Notice</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this notice? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteNotice} data-testid="confirm-delete-btn">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminDashboard;