import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { supabase } from '@core/services/supabase';

export type CommunityTab = 'news' | 'community_projects' | 'sk_projects' | 'green' | 'alerts';

export const useCommunityAdmin = () => {
  const [tab, setTab] = useState<CommunityTab>('news');
  const [loading, setLoading] = useState(false);

  // Barangay News
  const [news, setNews] = useState<any[]>([]);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsDesc, setNewsDesc]   = useState('');
  const [newsImage, setNewsImage] = useState('');

  // Community Projects
  const [projects, setProjects] = useState<any[]>([]);
  const [showProjForm, setShowProjForm] = useState(false);
  const [projTitle, setProjTitle]   = useState('');
  const [projDesc, setProjDesc]     = useState('');
  const [projImage, setProjImage]   = useState('');
  const [projStatus, setProjStatus] = useState('ongoing');

  // SK Projects
  const [skItems, setSkItems] = useState<any[]>([]);
  const [showSkForm, setShowSkForm] = useState(false);
  const [skTitle, setSkTitle]   = useState('');
  const [skDesc, setSkDesc]     = useState('');
  const [skImage, setSkImage]   = useState('');
  const [skStatus, setSkStatus] = useState('ongoing');

  // Green Corner
  const [posts, setPosts] = useState<any[]>([]);
  const [showPostForm, setShowPostForm] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postImage, setPostImage] = useState('');

  // Community Alerts
  const [alerts, setAlerts] = useState<any[]>([]);
  const [showAlertForm, setShowAlertForm] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertContent, setAlertContent] = useState('');
  const [alertSeverity, setAlertSeverity] = useState<'info' | 'warning' | 'critical'>('info');

  const fetchData = async () => {
    setLoading(true);
    try {
      if (tab === 'news') {
        const { data } = await supabase.from('barangay_news').select('*').order('created_at', { ascending: false });
        if (data) setNews(data);
      } else if (tab === 'community_projects') {
        const { data } = await supabase.from('community_projects').select('*').order('created_at', { ascending: false });
        if (data) setProjects(data);
      } else if (tab === 'sk_projects') {
        const { data } = await supabase.from('sk_projects').select('*').order('created_at', { ascending: false });
        if (data) setSkItems(data);
      } else if (tab === 'green') {
        const { data } = await supabase.from('green_corner_posts').select('*').order('created_at', { ascending: false });
        if (data) setPosts(data);
      } else if (tab === 'alerts') {
        const { data } = await supabase.from('community_alerts').select('*').order('created_at', { ascending: false });
        if (data) setAlerts(data);
      }
    } catch (e) {
      console.error('Fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [tab]);

  const deleteRow = async (table: string, id: string) => {
    Alert.alert('Delete', 'Remove this item?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const { error } = await supabase.from(table).delete().eq('id', id);
        if (!error) fetchData();
      }}
    ]);
  };

  const createNews = async () => {
    if (!newsTitle) return Alert.alert('Error', 'Title is required.');
    const { error } = await supabase.from('barangay_news').insert({ title: newsTitle, description: newsDesc, image_url: newsImage });
    if (error) return Alert.alert('Error', 'Failed to publish news.');
    setNewsTitle(''); setNewsDesc(''); setNewsImage(''); setShowNewsForm(false); fetchData();
  };

  const createProject = async (table: string, title: string, desc: string, image: string, status: string, callback: () => void) => {
    if (!title) return Alert.alert('Error', 'Title is required.');
    const { error } = await supabase.from(table).insert({ title, description: desc, image_url: image, status });
    if (error) return Alert.alert('Error', 'Failed to save project.');
    callback();
    fetchData();
  };

  const createPost = async () => {
    if (!postTitle) return Alert.alert('Error', 'Title is required.');
    const { error } = await supabase.from('green_corner_posts').insert({ title: postTitle, image_url: postImage || 'https://images.unsplash.com/photo-1591857172899-ec3668f448e0?w=500' });
    if (error) return Alert.alert('Error', 'Failed to create post.');
    setPostTitle(''); setPostImage(''); setShowPostForm(false); fetchData();
  };

  const createAlert = async () => {
    if (!alertTitle || !alertContent) return Alert.alert('Error', 'Title and content required.');
    const { error } = await supabase.from('community_alerts').insert({ title: alertTitle, content: alertContent, severity: alertSeverity, status: 'active' });
    if (error) return Alert.alert('Error', 'Failed to broadcast.');
    setAlertTitle(''); setAlertContent(''); setAlertSeverity('info'); setShowAlertForm(false); fetchData();
  };

  const resolveAlert = async (id: string) => {
    const { error } = await supabase.from('community_alerts').update({ status: 'resolved' }).eq('id', id);
    if (!error) fetchData();
  };

  return {
    tab, setTab,
    loading,
    news, showNewsForm, setShowNewsForm, newsTitle, setNewsTitle, newsDesc, setNewsDesc, newsImage, setNewsImage,
    projects, showProjForm, setShowProjForm, projTitle, setProjTitle, projDesc, setProjDesc, projImage, setProjImage, projStatus, setProjStatus,
    skItems, showSkForm, setShowSkForm, skTitle, setSkTitle, skDesc, setSkDesc, skImage, setSkImage, skStatus, setSkStatus,
    posts, showPostForm, setShowPostForm, postTitle, setPostTitle, postImage, setPostImage,
    alerts, showAlertForm, setShowAlertForm, alertTitle, setAlertTitle, alertContent, setAlertContent, alertSeverity, setAlertSeverity,
    deleteRow, createNews, createProject, createPost, createAlert, resolveAlert, fetchData
  };
};
