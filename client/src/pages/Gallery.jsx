import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';

function Gallery() {
  const [mediaItems, setMediaItems] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoUrl, setPhotoUrl] = useState('');
  const [commentText, setCommentText] = useState({});
  const [activeMenu, setActiveMenu] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  // 🔥 NEW: State toggle for personalized tracking filter
  const [showMyUploadsOnly, setShowMyUploadsOnly] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const currentEventId = location.state?.eventId || "65f1a2b3c4d5e6f7a8b9c0d2";
  const currentEventName = location.state?.eventName || "Event Media Album";

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
    fetchGallery();
  }, [currentEventId]);

  const fetchGallery = async () => {
    try {
      const response = await axios.post('http://localhost:5000/api/media/event-gallery', { eventId: currentEventId });
      setMediaItems(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error loading gallery:", error);
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!photoUrl) return;
    try {
      // Sending ONLY the URL and metadata—letting backend AI auto-tag!
      await axios.post('http://localhost:5000/api/media/upload', {
        url: photoUrl,
        eventId: currentEventId,
        userId: user?.id || "65f1a2b3c4d5e6f7a8b9c0d1"
      });
      setPhotoUrl('');
      fetchGallery();
    } catch (error) {
      alert("Error saving photo link");
    }
  };

  const handleLike = async (mediaId) => {
    try {
      await axios.post('http://localhost:5000/api/media/like', { mediaId, userId: user?.id });
      fetchGallery();
    } catch (error) {
      console.error("Error liking photo:", error);
    }
  };

  const handleAddComment = async (e, mediaId) => {
    e.preventDefault();
    const text = commentText[mediaId];
    if (!text) return;
    try {
      await axios.post('http://localhost:5000/api/media/comment', { mediaId, userId: user?.id, text });
      setCommentText({ ...commentText, [mediaId]: '' });
      fetchGallery();
    } catch (error) {
      console.error("Error posting comment:", error);
    }
  };

  const handleDeletePost = async (mediaId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/media/${mediaId}`);
      setActiveMenu(null);
      fetchGallery();
    } catch (error) {
      alert("Failed to delete post");
    }
  };

  const handleDeleteComment = async (mediaId, commentId) => {
    if (!window.confirm("Delete this comment from gallery?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/media/${mediaId}/comment/${commentId}`);
      fetchGallery();
    } catch (error) {
      alert("Failed to delete comment");
    }
  };

  // 🔥 ADVANCED TWO-TIER FILTER ENGINE
  const filteredMediaItems = mediaItems.filter(item => {
    // Tier 1: Workspace Filter (Matches item uploader id with active user session id)
    if (showMyUploadsOnly && item.uploadedBy !== user?.id) {
      return false;
    }
    // Tier 2: Real-time Smart Tag Search Query Matching
    if (!searchQuery) return true;
    return item.aiTags.some(tag => 
      tag.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Navigation Header */}
      <div style={{ backgroundColor: '#ffffff', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0' }}>
        <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 'bold', fontSize: '16px', cursor: 'pointer' }}>
          ⬅️ Back to Albums
        </button>
        <h2 style={{ margin: 0, color: '#1e3a8a' }}>{currentEventName}</h2>
        <div style={{ color: '#475569', fontWeight: '500' }}>👤 {user?.name} ({user?.role})</div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '40px auto', padding: '0 20px' }}>
        
        {/* Search Engine & Workspace Control Console */}
        <div style={{ marginBottom: '24px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
            <span style={{ position: 'absolute', left: '16px', top: '14px', fontSize: '18px', color: '#94a3b8' }}>🔍</span>
            <input 
              type="text" 
              placeholder="Search images by smart tags (e.g., Workshop, Festival)..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', padding: '14px 14px 14px 48px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '15px', boxSizing: 'border-box', outline: 'none' }}
            />
          </div>

          {/* 🔥 NEW UI INTERACTIVE TOGGLE FOR PERSONAL WORKSPACE TRACKING */}
          <button 
            onClick={() => setShowMyUploadsOnly(!showMyUploadsOnly)}
            style={{
              backgroundColor: showMyUploadsOnly ? '#1e3a8a' : 'white',
              color: showMyUploadsOnly ? 'white' : '#1e3a8a',
              border: '2px solid #1e3a8a',
              padding: '12px 20px',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontSize: '14px'
            }}
          >
            {showMyUploadsOnly ? '📁 Showing My Uploads' : '📁 Show My Uploads Only'}
          </button>
        </div>

        {/* Upload Form Section */}
        {user?.role !== 'Viewer' && (
          <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', marginBottom: '40px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ margin: '0 0 12px 0', color: '#0f172a' }}>Upload Photo Reference</h3>
            <form onSubmit={handleUpload} style={{ display: 'flex', gap: '12px' }}>
              <input type="url" placeholder="Paste image address URL here..." required value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} style={{ flex: 1, padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <button type="submit" style={{ backgroundColor: '#10b981', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                Upload 🚀
              </button>
            </form>
          </div>
        )}

        {/* Media Layout Grid */}
        {loading ? (
          <p style={{ textAlign: 'center', color: '#64748b' }}>Loading gallery media...</p>
        ) : filteredMediaItems.length === 0 ? (
          <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '12px', textAlign: 'center', border: '1px dashed #cbd5e1' }}>
            <p style={{ color: '#64748b', fontSize: '16px', margin: 0 }}>
              No images match your active search or ownership filter constraints.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '32px' }}>
            {filteredMediaItems.map((item) => (
              <div key={item._id} style={{ backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', position: 'relative' }}>
                
                {/* Three Dots Dropdown Admin Trigger */}
                {user?.role === 'Admin' && (
                  <div style={{ position: 'absolute', top: '12px', right: '12px', zIndex: 10 }}>
                    <button onClick={() => setActiveMenu(activeMenu === item._id ? null : item._id)} style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: 'white', border: 'none', width: '32px', height: '32px', borderRadius: '50%', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                      ⋮
                    </button>
                    {activeMenu === item._id && (
                      <div style={{ position: 'absolute', right: 0, marginTop: '4px', backgroundColor: 'white', borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', border: '1px solid #e2e8f0', width: '120px' }}>
                        <button onClick={() => handleDeletePost(item._id)} style={{ width: '100%', padding: '10px 14px', border: 'none', backgroundColor: 'transparent', color: '#ef4444', fontWeight: '600', cursor: 'pointer', textAlign: 'left', fontSize: '13px' }}>
                          🗑️ Delete Post
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <img src={item.url} alt="Event Asset" style={{ width: '100%', height: '220px', objectFit: 'cover' }} onError={(e)=>{e.target.src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=600&q=80"}} />

                <div style={{ padding: '16px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {item.aiTags.map((tag, idx) => (
                      <span key={idx} style={{ backgroundColor: '#f0fdf4', color: '#16a34a', padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', border: '1px solid #dcfce7' }}>
                        🏷️ {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9' }}>
                  <button onClick={() => handleLike(item._id)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    ❤️ <span style={{ fontWeight: 'bold', color: '#ef4444' }}>{item.likes?.length || 0} Likes</span>
                  </button>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>Verified Platform Asset</span>
                </div>

                <div style={{ padding: '16px', backgroundColor: '#fafafa', maxHeight: '140px', overflowY: 'auto' }}>
                  {item.comments?.length === 0 ? (
                    <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>No comments yet...</p>
                  ) : (
                    item.comments.map((c, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px 0' }}>
                        <p style={{ margin: 0, fontSize: '13px', color: '#334155', flex: 1 }}>
                          <strong style={{ color: '#1e3a8a' }}>User:</strong> {c.text}
                        </p>
                        {user?.role === 'Admin' && (
                          <button onClick={() => handleDeleteComment(item._id, c._id)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px', padding: '0 4px' }}>
                            ❌
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={(e) => handleAddComment(e, item._id)} style={{ display: 'flex', borderTop: '1px solid #e2e8f0' }}>
                  <input type="text" placeholder="Add a comment..." required value={commentText[item._id] || ''} onChange={(e) => setCommentText({ ...commentText, [item._id]: e.target.value })} style={{ flex: 1, padding: '10px 14px', border: 'none', outline: 'none', fontSize: '13px' }} />
                  <button type="submit" style={{ border: 'none', backgroundColor: '#2563eb', color: 'white', padding: '0 16px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer' }}>
                    Post
                  </button>
                </form>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Gallery;