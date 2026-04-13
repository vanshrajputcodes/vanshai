import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, AppRole } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { 
  ArrowLeft, Users, BarChart3, Shield, Crown, User, MessageSquare, 
  CreditCard, Search, RefreshCw, Clock, Gift, Activity, Zap,
  Plus, Trash2, Edit, Tag, Settings, Megaphone, Star, HardDrive, AlertTriangle
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

interface UserWithRole {
  id: string;
  full_name: string | null;
  username: string;
  avatar_url: string | null;
  created_at: string;
  role: AppRole;
}

interface ChatMessage {
  id: string;
  user_id: string | null;
  session_id: string;
  content: string;
  is_user: boolean;
  message_type: string;
  created_at: string;
  username?: string;
}

interface Subscription {
  id: string;
  user_id: string;
  plan_name: string;
  price_inr: number;
  status: string;
  started_at: string;
  expires_at: string;
  is_trial: boolean;
  username?: string;
}

interface Offer {
  id: string;
  title: string;
  description: string | null;
  discount_percentage: number;
  discount_amount: number;
  is_active: boolean;
  valid_from: string;
  valid_until: string | null;
  created_at: string;
}

interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  link_url: string | null;
  background_color: string;
  text_color: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
}

interface Rating {
  id: string;
  user_id: string | null;
  session_id: string | null;
  rating: number;
  message: string | null;
  created_at: string;
  username?: string;
}

interface AppSetting {
  id: string;
  key: string;
  value: string;
  description: string | null;
}

const Admin = () => {
  const navigate = useNavigate();
  const { user, role, loading } = useAuth();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [settings, setSettings] = useState<AppSetting[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [loadingSubscriptions, setLoadingSubscriptions] = useState(true);
  const [loadingOffers, setLoadingOffers] = useState(true);
  const [loadingBanners, setLoadingBanners] = useState(true);
  const [loadingRatings, setLoadingRatings] = useState(true);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageFilter, setMessageFilter] = useState<'all' | 'user' | 'bot'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [newOffer, setNewOffer] = useState({ title: '', description: '', discount_percentage: 0, discount_amount: 0 });
  const [newBanner, setNewBanner] = useState({ title: '', subtitle: '', image_url: '', link_url: '', background_color: '#000000', text_color: '#ffffff' });
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);
  const [bannerDialogOpen, setBannerDialogOpen] = useState(false);

  const [stats, setStats] = useState({
    totalUsers: 0,
    freeUsers: 0,
    mentorshipUsers: 0,
    adminUsers: 0,
    totalMessages: 0,
    totalRatings: 0,
    averageRating: 0,
    activeSubscriptions: 0,
    trialSubscriptions: 0,
    expiredSubscriptions: 0,
    storageUsedKB: 0
  });
  
  const [clearingChats, setClearingChats] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user || role !== 'admin') {
      navigate('/');
      toast({ title: "Access Denied", description: "Admin privileges required", variant: "destructive" });
    }
  }, [user, role, loading, navigate]);

  useEffect(() => {
    if (role === 'admin') {
      fetchUsers();
      fetchMessages();
      fetchSubscriptions();
      fetchOffers();
      fetchBanners();
      fetchRatings();
      fetchSettings();
    }
  }, [role]);

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const { data: profiles, error: profilesError } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (profilesError) throw profilesError;
      const { data: roles, error: rolesError } = await supabase.from('user_roles').select('*');
      if (rolesError) throw rolesError;
      const usersWithRoles: UserWithRole[] = (profiles || []).map(profile => ({
        ...profile,
        role: (roles?.find(r => r.user_id === profile.id)?.role as AppRole) || 'free'
      }));
      setUsers(usersWithRoles);
      setStats(prev => ({
        ...prev,
        totalUsers: usersWithRoles.length,
        freeUsers: usersWithRoles.filter(u => u.role === 'free').length,
        mentorshipUsers: usersWithRoles.filter(u => u.role === 'mentorship').length,
        adminUsers: usersWithRoles.filter(u => u.role === 'admin').length
      }));
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({ title: "Error", description: "Failed to fetch users", variant: "destructive" });
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchMessages = async () => {
    try {
      setLoadingMessages(true);
      const { data: messagesData, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(1000);
      if (error) throw error;
      const userIds = [...new Set((messagesData || []).filter(m => m.user_id).map(m => m.user_id))];
      let profilesMap: Record<string, string> = {};
      if (userIds.length > 0) {
        const { data: profiles } = await supabase.from('profiles').select('id, username').in('id', userIds);
        profilesMap = (profiles || []).reduce((acc, p) => ({ ...acc, [p.id]: p.username }), {});
      }
      setMessages((messagesData || []).map(msg => ({ ...msg, username: msg.user_id ? profilesMap[msg.user_id] : 'Anonymous' })));
      
      // Calculate storage - estimate based on message content length
      const totalChars = (messagesData || []).reduce((acc, msg) => acc + (msg.content?.length || 0), 0);
      const estimatedKB = Math.round(totalChars / 1024);
      
      setStats(prev => ({ ...prev, totalMessages: messagesData?.length || 0, storageUsedKB: estimatedKB }));
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoadingMessages(false);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      setLoadingSubscriptions(true);
      const { data: subsData, error } = await supabase.from('subscriptions').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      const userIds = [...new Set((subsData || []).map(s => s.user_id))];
      let profilesMap: Record<string, string> = {};
      if (userIds.length > 0) {
        const { data: profiles } = await supabase.from('profiles').select('id, username').in('id', userIds);
        profilesMap = (profiles || []).reduce((acc, p) => ({ ...acc, [p.id]: p.username }), {});
      }
      const subsWithUsernames = (subsData || []).map(sub => ({ ...sub, username: profilesMap[sub.user_id] || 'Unknown' }));
      setSubscriptions(subsWithUsernames);
      const now = new Date();
      setStats(prev => ({
        ...prev,
        activeSubscriptions: subsWithUsernames.filter(s => s.status === 'active' && new Date(s.expires_at) > now).length,
        trialSubscriptions: subsWithUsernames.filter(s => s.is_trial && s.status === 'active').length,
        expiredSubscriptions: subsWithUsernames.filter(s => new Date(s.expires_at) <= now || s.status === 'expired').length
      }));
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    } finally {
      setLoadingSubscriptions(false);
    }
  };

  const fetchOffers = async () => {
    try {
      setLoadingOffers(true);
      const { data, error } = await supabase.from('offers').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setOffers(data || []);
    } catch (error) {
      console.error('Error fetching offers:', error);
    } finally {
      setLoadingOffers(false);
    }
  };

  const fetchBanners = async () => {
    try {
      setLoadingBanners(true);
      const { data, error } = await supabase.from('banners').select('*').order('display_order', { ascending: true });
      if (error) throw error;
      setBanners(data || []);
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setLoadingBanners(false);
    }
  };

  const fetchRatings = async () => {
    try {
      setLoadingRatings(true);
      const { data, error } = await supabase.from('ratings').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      
      const userIds = [...new Set((data || []).filter(r => r.user_id).map(r => r.user_id))];
      let profilesMap: Record<string, string> = {};
      if (userIds.length > 0) {
        const { data: profiles } = await supabase.from('profiles').select('id, username').in('id', userIds);
        profilesMap = (profiles || []).reduce((acc, p) => ({ ...acc, [p.id]: p.username }), {});
      }
      
      const ratingsWithUsernames = (data || []).map(r => ({
        ...r,
        username: r.user_id ? profilesMap[r.user_id] : 'Anonymous'
      }));
      
      setRatings(ratingsWithUsernames);
      
      const totalRatings = ratingsWithUsernames.length;
      const averageRating = totalRatings > 0 
        ? ratingsWithUsernames.reduce((sum, r) => sum + r.rating, 0) / totalRatings 
        : 0;
      
      setStats(prev => ({
        ...prev,
        totalRatings,
        averageRating: Math.round(averageRating * 10) / 10
      }));
    } catch (error) {
      console.error('Error fetching ratings:', error);
    } finally {
      setLoadingRatings(false);
    }
  };

  const deleteRating = async (id: string) => {
    try {
      const { error } = await supabase.from('ratings').delete().eq('id', id);
      if (error) throw error;
      toast({ title: "Success", description: "Rating deleted" });
      fetchRatings();
    } catch (error) {
      console.error('Error deleting rating:', error);
    }
  };

  const fetchSettings = async () => {
    try {
      setLoadingSettings(true);
      const { data, error } = await supabase.from('app_settings').select('*');
      if (error) throw error;
      setSettings(data || []);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoadingSettings(false);
    }
  };

  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchUsers(), fetchMessages(), fetchSubscriptions(), fetchOffers(), fetchBanners(), fetchRatings(), fetchSettings()]);
    setIsRefreshing(false);
    toast({ title: "Refreshed", description: "All data updated" });
  };

  const clearAllChats = async () => {
    try {
      setClearingChats(true);
      const { error } = await supabase.from('messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (error) throw error;
      toast({ title: "Success", description: `All ${stats.totalMessages} messages deleted` });
      fetchMessages();
    } catch (error) {
      console.error('Error clearing chats:', error);
      toast({ title: "Error", description: "Failed to clear chats", variant: "destructive" });
    } finally {
      setClearingChats(false);
    }
  };

  const updateUserRole = async (userId: string, newRole: AppRole) => {
    try {
      const { error } = await supabase.from('user_roles').update({ role: newRole }).eq('user_id', userId);
      if (error) throw error;
      toast({ title: "Success", description: `Role updated to ${newRole}` });
      fetchUsers();
    } catch (error) {
      console.error('Error updating role:', error);
      toast({ title: "Error", description: "Failed to update role", variant: "destructive" });
    }
  };

  const extendSubscription = async (subscriptionId: string, weeks: number) => {
    try {
      const sub = subscriptions.find(s => s.id === subscriptionId);
      if (!sub) return;
      const newExpiry = new Date(new Date(sub.expires_at).getTime() + weeks * 7 * 24 * 60 * 60 * 1000);
      const { error } = await supabase.from('subscriptions').update({ expires_at: newExpiry.toISOString(), status: 'active' }).eq('id', subscriptionId);
      if (error) throw error;
      toast({ title: "Success", description: `Extended by ${weeks} weeks` });
      fetchSubscriptions();
    } catch (error) {
      console.error('Error extending subscription:', error);
    }
  };

  const grantTrialToUser = async (userId: string) => {
    try {
      const { error } = await supabase.from('subscriptions').insert({
        user_id: userId,
        plan_name: 'mentorship',
        price_inr: 49,
        status: 'active',
        started_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 4 * 7 * 24 * 60 * 60 * 1000).toISOString(),
        is_trial: true
      });
      if (error) throw error;
      toast({ title: "Success", description: "4-week trial granted" });
      fetchSubscriptions();
    } catch (error) {
      console.error('Error granting trial:', error);
    }
  };

  const createOffer = async () => {
    try {
      const { error } = await supabase.from('offers').insert({ ...newOffer, is_active: true });
      if (error) throw error;
      toast({ title: "Success", description: "Offer created" });
      setNewOffer({ title: '', description: '', discount_percentage: 0, discount_amount: 0 });
      setOfferDialogOpen(false);
      fetchOffers();
    } catch (error) {
      console.error('Error creating offer:', error);
      toast({ title: "Error", description: "Failed to create offer", variant: "destructive" });
    }
  };

  const updateOffer = async () => {
    if (!editingOffer) return;
    try {
      const { error } = await supabase.from('offers').update({
        title: editingOffer.title,
        description: editingOffer.description,
        discount_percentage: editingOffer.discount_percentage,
        discount_amount: editingOffer.discount_amount,
        is_active: editingOffer.is_active
      }).eq('id', editingOffer.id);
      if (error) throw error;
      toast({ title: "Success", description: "Offer updated" });
      setEditingOffer(null);
      fetchOffers();
    } catch (error) {
      console.error('Error updating offer:', error);
    }
  };

  const deleteOffer = async (id: string) => {
    try {
      const { error } = await supabase.from('offers').delete().eq('id', id);
      if (error) throw error;
      toast({ title: "Success", description: "Offer deleted" });
      fetchOffers();
    } catch (error) {
      console.error('Error deleting offer:', error);
    }
  };

  const toggleOfferActive = async (id: string, isActive: boolean) => {
    try {
      await supabase.from('offers').update({ is_active: isActive }).eq('id', id);
      fetchOffers();
    } catch (error) {
      console.error('Error toggling offer:', error);
    }
  };

  const createBanner = async () => {
    try {
      const { error } = await supabase.from('banners').insert({ ...newBanner, is_active: true });
      if (error) throw error;
      toast({ title: "Success", description: "Banner created" });
      setNewBanner({ title: '', subtitle: '', image_url: '', link_url: '', background_color: '#000000', text_color: '#ffffff' });
      setBannerDialogOpen(false);
      fetchBanners();
    } catch (error) {
      console.error('Error creating banner:', error);
      toast({ title: "Error", description: "Failed to create banner", variant: "destructive" });
    }
  };

  const updateBanner = async () => {
    if (!editingBanner) return;
    try {
      const { error } = await supabase.from('banners').update({
        title: editingBanner.title,
        subtitle: editingBanner.subtitle,
        image_url: editingBanner.image_url,
        link_url: editingBanner.link_url,
        background_color: editingBanner.background_color,
        text_color: editingBanner.text_color,
        is_active: editingBanner.is_active
      }).eq('id', editingBanner.id);
      if (error) throw error;
      toast({ title: "Success", description: "Banner updated" });
      setEditingBanner(null);
      fetchBanners();
    } catch (error) {
      console.error('Error updating banner:', error);
    }
  };

  const deleteBanner = async (id: string) => {
    try {
      const { error } = await supabase.from('banners').delete().eq('id', id);
      if (error) throw error;
      toast({ title: "Success", description: "Banner deleted" });
      fetchBanners();
    } catch (error) {
      console.error('Error deleting banner:', error);
    }
  };

  const toggleBannerActive = async (id: string, isActive: boolean) => {
    try {
      await supabase.from('banners').update({ is_active: isActive }).eq('id', id);
      fetchBanners();
    } catch (error) {
      console.error('Error toggling banner:', error);
    }
  };

  const updateSetting = async (key: string, value: string) => {
    try {
      const { error } = await supabase.from('app_settings').update({ value }).eq('key', key);
      if (error) throw error;
      toast({ title: "Success", description: "Setting updated" });
      fetchSettings();
    } catch (error) {
      console.error('Error updating setting:', error);
    }
  };

  const getRoleBadgeVariant = (role: AppRole) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'mentorship': return 'default';
      default: return 'secondary';
    }
  };

  const getRoleIcon = (role: AppRole) => {
    switch (role) {
      case 'admin': return <Shield className="h-3 w-3" />;
      case 'mentorship': return <Crown className="h-3 w-3" />;
      default: return <User className="h-3 w-3" />;
    }
  };

  const getSubscriptionStatusBadge = (sub: Subscription) => {
    const now = new Date();
    const expiresAt = new Date(sub.expires_at);
    if (sub.status === 'cancelled') return <Badge variant="outline">Cancelled</Badge>;
    if (expiresAt <= now) return <Badge variant="destructive">Expired</Badge>;
    if (sub.is_trial) return <Badge className="bg-emerald-500 text-white">Trial</Badge>;
    return <Badge className="bg-primary">Active</Badge>;
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMessages = messages.filter(msg => {
    if (messageFilter === 'user' && !msg.is_user) return false;
    if (messageFilter === 'bot' && msg.is_user) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="fixed inset-0 bg-background flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-3 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (role !== 'admin') return null;

  return (
    <div className="fixed inset-0 flex flex-col bg-gradient-to-br from-background via-background to-muted/20">
      <header className="flex-shrink-0 border-b border-border/50 bg-background/80 backdrop-blur-xl z-50">
        <div className="flex h-14 items-center gap-3 px-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <Shield className="h-4 w-4 text-primary-foreground" />
            </div>
            <h1 className="text-lg font-bold">Admin</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-medium">
              <Activity className="h-3 w-3 animate-pulse" />
              Live
            </div>
            <Button variant="outline" size="sm" onClick={handleRefreshAll} disabled={isRefreshing}>
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="container max-w-7xl px-4 py-4 space-y-4 pb-8">
          {/* Stats */}
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            <Card className="border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-3">
                <CardTitle className="text-xs font-medium text-muted-foreground">Users</CardTitle>
                <Users className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent className="p-3 pt-0">
                <div className="text-2xl font-bold">{stats.totalUsers}</div>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-3">
                <CardTitle className="text-xs font-medium text-muted-foreground">Messages</CardTitle>
                <MessageSquare className="h-4 w-4 text-violet-500" />
              </CardHeader>
              <CardContent className="p-3 pt-0">
                <div className="text-2xl font-bold">{stats.totalMessages}</div>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-3">
                <CardTitle className="text-xs font-medium text-muted-foreground">Active Subs</CardTitle>
                <Zap className="h-4 w-4 text-emerald-500" />
              </CardHeader>
              <CardContent className="p-3 pt-0">
                <div className="text-2xl font-bold">{stats.activeSubscriptions}</div>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-3">
                <CardTitle className="text-xs font-medium text-muted-foreground">Mentorship</CardTitle>
                <Crown className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent className="p-3 pt-0">
                <div className="text-2xl font-bold">{stats.mentorshipUsers}</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="users" className="space-y-4">
            <TabsList className="w-full grid grid-cols-5 sm:grid-cols-9 bg-muted/50 p-1 rounded-xl">
              <TabsTrigger value="users" className="text-xs"><Users className="h-4 w-4" /></TabsTrigger>
              <TabsTrigger value="subscriptions" className="text-xs"><CreditCard className="h-4 w-4" /></TabsTrigger>
              <TabsTrigger value="messages" className="text-xs"><MessageSquare className="h-4 w-4" /></TabsTrigger>
              <TabsTrigger value="ratings" className="text-xs"><Star className="h-4 w-4" /></TabsTrigger>
              <TabsTrigger value="storage" className="text-xs"><HardDrive className="h-4 w-4" /></TabsTrigger>
              <TabsTrigger value="offers" className="text-xs"><Tag className="h-4 w-4" /></TabsTrigger>
              <TabsTrigger value="banners" className="text-xs"><Megaphone className="h-4 w-4" /></TabsTrigger>
              <TabsTrigger value="settings" className="text-xs"><Settings className="h-4 w-4" /></TabsTrigger>
              <TabsTrigger value="analytics" className="text-xs"><BarChart3 className="h-4 w-4" /></TabsTrigger>
            </TabsList>

            {/* Users Tab */}
            <TabsContent value="users">
              <Card>
                <CardHeader className="p-4">
                  <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Shield className="h-5 w-5 text-primary" />
                      Role Management
                    </CardTitle>
                    <div className="relative w-full sm:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Search..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0 sm:p-4">
                  {loadingUsers ? (
                    <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
                  ) : (
                    <div className="max-h-[400px] overflow-y-auto">
                      <div className="space-y-2 p-4 sm:p-0">
                        {filteredUsers.map((u) => (
                          <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border border-border/50 gap-3">
                            <div className="flex items-center gap-3">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                                {u.username[0].toUpperCase()}
                              </div>
                              <div>
                                <p className="font-medium">@{u.username}</p>
                                <p className="text-xs text-muted-foreground">{u.full_name || 'No name'}</p>
                              </div>
                              <Badge variant={getRoleBadgeVariant(u.role)} className="flex items-center gap-1">
                                {getRoleIcon(u.role)}
                                {u.role}
                              </Badge>
                            </div>
                            <div className="flex gap-2">
                              <Select value={u.role} onValueChange={(v: AppRole) => updateUserRole(u.id, v)} disabled={u.id === user?.id}>
                                <SelectTrigger className="w-32 h-9"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="free">Free</SelectItem>
                                  <SelectItem value="mentorship">Mentorship</SelectItem>
                                  <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button size="sm" variant="outline" onClick={() => grantTrialToUser(u.id)}><Gift className="h-4 w-4" /></Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Subscriptions Tab */}
            <TabsContent value="subscriptions">
              <Card>
                <CardHeader className="p-4">
                  <CardTitle className="text-lg flex items-center gap-2"><CreditCard className="h-5 w-5" />Subscriptions</CardTitle>
                </CardHeader>
                <CardContent className="p-0 sm:p-4">
                  {loadingSubscriptions ? (
                    <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
                  ) : (
                    <div className="max-h-[400px] overflow-y-auto space-y-2 p-4 sm:p-0">
                      {subscriptions.map((sub) => (
                        <div key={sub.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg border border-border/50 gap-3">
                          <div>
                            <p className="font-medium">@{sub.username}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span>₹{sub.price_inr}</span>
                              <span>•</span>
                              <Clock className="h-3 w-3" />
                              <span>Expires: {new Date(sub.expires_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getSubscriptionStatusBadge(sub)}
                            <Button size="sm" variant="outline" onClick={() => extendSubscription(sub.id, 1)}>+1W</Button>
                            <Button size="sm" variant="outline" onClick={() => extendSubscription(sub.id, 4)}>+4W</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Messages Tab */}
            <TabsContent value="messages">
              <Card>
                <CardHeader className="p-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg">Messages</CardTitle>
                    <Select value={messageFilter} onValueChange={(v: 'all' | 'user' | 'bot') => setMessageFilter(v)}>
                      <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="bot">Bot</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent className="p-0 sm:p-4">
                  <div className="max-h-[400px] overflow-y-auto space-y-2 p-4 sm:p-0">
                    {filteredMessages.slice(0, 50).map((msg) => (
                      <div key={msg.id} className={`p-3 rounded-lg border ${msg.is_user ? 'border-primary/30 bg-primary/5' : 'border-border/50'}`}>
                        <div className="flex justify-between text-xs text-muted-foreground mb-1">
                          <span>{msg.is_user ? `@${msg.username}` : 'Bot'}</span>
                          <span>{new Date(msg.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-sm line-clamp-2">{msg.content}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Ratings Tab */}
            <TabsContent value="ratings">
              <Card>
                <CardHeader className="p-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Star className="h-5 w-5 text-yellow-500" />
                      User Ratings
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-yellow-500">
                        Avg: {stats.averageRating}/5 ⭐
                      </Badge>
                      <Badge variant="secondary">
                        {stats.totalRatings} total
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0 sm:p-4">
                  {loadingRatings ? (
                    <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
                  ) : ratings.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">No ratings yet</div>
                  ) : (
                    <div className="max-h-[400px] overflow-y-auto space-y-2 p-4 sm:p-0">
                      {ratings.map((r) => (
                        <div key={r.id} className="flex flex-col sm:flex-row sm:items-start justify-between p-3 rounded-lg border border-border/50 gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm">@{r.username}</span>
                              <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    size={14}
                                    className={star <= r.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}
                                  />
                                ))}
                              </div>
                            </div>
                            {r.message && (
                              <p className="text-sm text-muted-foreground">{r.message}</p>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(r.created_at).toLocaleString()}
                            </p>
                          </div>
                          <Button size="sm" variant="ghost" onClick={() => deleteRating(r.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Storage Tab */}
            <TabsContent value="storage">
              <Card>
                <CardHeader className="p-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <HardDrive className="h-5 w-5 text-violet-500" />
                      Storage Management
                    </CardTitle>
                    <Badge variant="outline" className="text-violet-500">
                      {stats.storageUsedKB < 1024 
                        ? `${stats.storageUsedKB} KB` 
                        : `${(stats.storageUsedKB / 1024).toFixed(2)} MB`} used
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-4 space-y-6">
                  {/* Storage Usage Card */}
                  <div className="p-4 rounded-lg border border-border/50 bg-gradient-to-br from-violet-500/5 to-transparent">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">Messages Storage</span>
                      <span className="text-sm text-muted-foreground">
                        {stats.storageUsedKB < 1024 
                          ? `${stats.storageUsedKB} KB` 
                          : `${(stats.storageUsedKB / 1024).toFixed(2)} MB`} / 500 MB
                      </span>
                    </div>
                    <Progress 
                      value={Math.min((stats.storageUsedKB / (500 * 1024)) * 100, 100)} 
                      className="h-3"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      {((stats.storageUsedKB / (500 * 1024)) * 100).toFixed(2)}% of storage used
                    </p>
                  </div>

                  {/* Storage Stats */}
                  <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
                    <div className="p-4 rounded-lg border border-border/50 text-center">
                      <p className="text-2xl font-bold text-violet-600">{stats.totalMessages}</p>
                      <p className="text-xs text-muted-foreground">Total Messages</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border/50 text-center">
                      <p className="text-2xl font-bold text-blue-600">
                        {messages.filter(m => m.is_user).length}
                      </p>
                      <p className="text-xs text-muted-foreground">User Messages</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border/50 text-center">
                      <p className="text-2xl font-bold text-emerald-600">
                        {messages.filter(m => !m.is_user).length}
                      </p>
                      <p className="text-xs text-muted-foreground">Bot Messages</p>
                    </div>
                  </div>

                  {/* Clear All Chats */}
                  <div className="p-4 rounded-lg border border-destructive/30 bg-destructive/5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
                        <div>
                          <p className="font-medium text-destructive">Clear All Chat History</p>
                          <p className="text-xs text-muted-foreground">
                            This will permanently delete all {stats.totalMessages} messages. This action cannot be undone.
                          </p>
                        </div>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" disabled={clearingChats || stats.totalMessages === 0}>
                            <Trash2 className="h-4 w-4 mr-1" />
                            {clearingChats ? 'Clearing...' : 'Clear All Chats'}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete all {stats.totalMessages} messages ({stats.storageUsedKB} KB).
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={clearAllChats} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                              Yes, Delete All
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Offers Tab */}
            <TabsContent value="offers">
              <Card>
                <CardHeader className="p-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg flex items-center gap-2"><Tag className="h-5 w-5" />Offers</CardTitle>
                    <Dialog open={offerDialogOpen} onOpenChange={setOfferDialogOpen}>
                      <Button size="sm" onClick={() => setOfferDialogOpen(true)}><Plus className="h-4 w-4 mr-1" />Add Offer</Button>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Create Offer</DialogTitle></DialogHeader>
                        <div className="space-y-4">
                          <div><Label>Title</Label><Input value={newOffer.title} onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })} /></div>
                          <div><Label>Description</Label><Textarea value={newOffer.description} onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })} /></div>
                          <div className="grid grid-cols-2 gap-4">
                            <div><Label>Discount %</Label><Input type="number" value={newOffer.discount_percentage} onChange={(e) => setNewOffer({ ...newOffer, discount_percentage: parseInt(e.target.value) || 0 })} /></div>
                            <div><Label>Discount ₹</Label><Input type="number" value={newOffer.discount_amount} onChange={(e) => setNewOffer({ ...newOffer, discount_amount: parseInt(e.target.value) || 0 })} /></div>
                          </div>
                        </div>
                        <DialogFooter><Button onClick={createOffer}>Create</Button></DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent className="p-0 sm:p-4">
                  {loadingOffers ? (
                    <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
                  ) : offers.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">No offers yet</div>
                  ) : (
                    <div className="space-y-2 p-4 sm:p-0">
                      {offers.map((offer) => (
                        <div key={offer.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                          <div className="flex-1">
                            <p className="font-medium">{offer.title}</p>
                            <p className="text-xs text-muted-foreground">{offer.description}</p>
                            <div className="flex gap-2 mt-1">
                              {offer.discount_percentage > 0 && <Badge variant="outline">{offer.discount_percentage}% off</Badge>}
                              {offer.discount_amount > 0 && <Badge variant="outline">₹{offer.discount_amount} off</Badge>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch checked={offer.is_active} onCheckedChange={(v) => toggleOfferActive(offer.id, v)} />
                            <Button size="icon" variant="ghost" onClick={() => setEditingOffer(offer)}><Edit className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => deleteOffer(offer.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              {editingOffer && (
                <Dialog open={!!editingOffer} onOpenChange={() => setEditingOffer(null)}>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Edit Offer</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                      <div><Label>Title</Label><Input value={editingOffer.title} onChange={(e) => setEditingOffer({ ...editingOffer, title: e.target.value })} /></div>
                      <div><Label>Description</Label><Textarea value={editingOffer.description || ''} onChange={(e) => setEditingOffer({ ...editingOffer, description: e.target.value })} /></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><Label>Discount %</Label><Input type="number" value={editingOffer.discount_percentage} onChange={(e) => setEditingOffer({ ...editingOffer, discount_percentage: parseInt(e.target.value) || 0 })} /></div>
                        <div><Label>Discount ₹</Label><Input type="number" value={editingOffer.discount_amount} onChange={(e) => setEditingOffer({ ...editingOffer, discount_amount: parseInt(e.target.value) || 0 })} /></div>
                      </div>
                      <div className="flex items-center gap-2"><Switch checked={editingOffer.is_active} onCheckedChange={(v) => setEditingOffer({ ...editingOffer, is_active: v })} /><Label>Active</Label></div>
                    </div>
                    <DialogFooter><Button onClick={updateOffer}>Save</Button></DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </TabsContent>

            {/* Banners Tab */}
            <TabsContent value="banners">
              <Card>
                <CardHeader className="p-4">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg flex items-center gap-2"><Megaphone className="h-5 w-5" />Banners</CardTitle>
                    <Dialog open={bannerDialogOpen} onOpenChange={setBannerDialogOpen}>
                      <Button size="sm" onClick={() => setBannerDialogOpen(true)}><Plus className="h-4 w-4 mr-1" />Add Banner</Button>
                      <DialogContent>
                        <DialogHeader><DialogTitle>Create Banner</DialogTitle></DialogHeader>
                        <div className="space-y-4">
                          <div><Label>Title</Label><Input value={newBanner.title} onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })} /></div>
                          <div><Label>Subtitle</Label><Input value={newBanner.subtitle} onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })} /></div>
                          <div><Label>Image URL</Label><Input value={newBanner.image_url} onChange={(e) => setNewBanner({ ...newBanner, image_url: e.target.value })} /></div>
                          <div><Label>Link URL</Label><Input value={newBanner.link_url} onChange={(e) => setNewBanner({ ...newBanner, link_url: e.target.value })} /></div>
                          <div className="grid grid-cols-2 gap-4">
                            <div><Label>BG Color</Label><Input type="color" value={newBanner.background_color} onChange={(e) => setNewBanner({ ...newBanner, background_color: e.target.value })} /></div>
                            <div><Label>Text Color</Label><Input type="color" value={newBanner.text_color} onChange={(e) => setNewBanner({ ...newBanner, text_color: e.target.value })} /></div>
                          </div>
                        </div>
                        <DialogFooter><Button onClick={createBanner}>Create</Button></DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent className="p-0 sm:p-4">
                  {loadingBanners ? (
                    <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
                  ) : banners.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">No banners yet</div>
                  ) : (
                    <div className="space-y-2 p-4 sm:p-0">
                      {banners.map((banner) => (
                        <div key={banner.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                          <div className="flex items-center gap-3">
                            <div className="w-16 h-10 rounded flex items-center justify-center text-xs" style={{ backgroundColor: banner.background_color, color: banner.text_color }}>
                              Preview
                            </div>
                            <div>
                              <p className="font-medium">{banner.title}</p>
                              <p className="text-xs text-muted-foreground">{banner.subtitle}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch checked={banner.is_active} onCheckedChange={(v) => toggleBannerActive(banner.id, v)} />
                            <Button size="icon" variant="ghost" onClick={() => setEditingBanner(banner)}><Edit className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => deleteBanner(banner.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              {editingBanner && (
                <Dialog open={!!editingBanner} onOpenChange={() => setEditingBanner(null)}>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Edit Banner</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                      <div><Label>Title</Label><Input value={editingBanner.title} onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })} /></div>
                      <div><Label>Subtitle</Label><Input value={editingBanner.subtitle || ''} onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })} /></div>
                      <div><Label>Image URL</Label><Input value={editingBanner.image_url || ''} onChange={(e) => setEditingBanner({ ...editingBanner, image_url: e.target.value })} /></div>
                      <div><Label>Link URL</Label><Input value={editingBanner.link_url || ''} onChange={(e) => setEditingBanner({ ...editingBanner, link_url: e.target.value })} /></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><Label>BG Color</Label><Input type="color" value={editingBanner.background_color} onChange={(e) => setEditingBanner({ ...editingBanner, background_color: e.target.value })} /></div>
                        <div><Label>Text Color</Label><Input type="color" value={editingBanner.text_color} onChange={(e) => setEditingBanner({ ...editingBanner, text_color: e.target.value })} /></div>
                      </div>
                      <div className="flex items-center gap-2"><Switch checked={editingBanner.is_active} onCheckedChange={(v) => setEditingBanner({ ...editingBanner, is_active: v })} /><Label>Active</Label></div>
                    </div>
                    <DialogFooter><Button onClick={updateBanner}>Save</Button></DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings">
              <Card>
                <CardHeader className="p-4">
                  <CardTitle className="text-lg flex items-center gap-2"><Settings className="h-5 w-5" />App Settings</CardTitle>
                  <CardDescription>Configure subscription pricing, durations, and UI theme</CardDescription>
                </CardHeader>
                <CardContent className="p-4">
                  {loadingSettings ? (
                    <div className="flex justify-center py-12"><div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" /></div>
                  ) : (
                    <div className="space-y-4">
                      {settings.map((setting) => (
                        <div key={setting.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border border-border/50 gap-3">
                          <div>
                            <p className="font-medium capitalize">{setting.key.replace(/_/g, ' ')}</p>
                            <p className="text-xs text-muted-foreground">{setting.description}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            {setting.key === 'default_theme' ? (
                              <Select
                                value={setting.value}
                                onValueChange={(value) => {
                                  const newSettings = settings.map(s => s.id === setting.id ? { ...s, value } : s);
                                  setSettings(newSettings);
                                  updateSetting(setting.key, value);
                                }}
                              >
                                <SelectTrigger className="w-40">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="default">
                                    <span className="flex items-center gap-2">
                                      🖥️ Default
                                    </span>
                                  </SelectItem>
                                  <SelectItem value="gamified">
                                    <span className="flex items-center gap-2">
                                      🎮 Gamified
                                    </span>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            ) : (
                              <>
                                <Input
                                  className="w-32"
                                  value={setting.value}
                                  onChange={(e) => {
                                    const newSettings = settings.map(s => s.id === setting.id ? { ...s, value: e.target.value } : s);
                                    setSettings(newSettings);
                                  }}
                                />
                                <Button size="sm" onClick={() => updateSetting(setting.key, setting.value)}>Save</Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics">
              <Card>
                <CardHeader className="p-4">
                  <CardTitle className="text-lg flex items-center gap-2"><BarChart3 className="h-5 w-5" />Analytics Overview</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                    <div className="p-4 rounded-lg bg-blue-500/10 text-center">
                      <p className="text-3xl font-bold text-blue-600">{stats.totalUsers}</p>
                      <p className="text-sm text-muted-foreground">Total Users</p>
                    </div>
                    <div className="p-4 rounded-lg bg-emerald-500/10 text-center">
                      <p className="text-3xl font-bold text-emerald-600">{stats.activeSubscriptions}</p>
                      <p className="text-sm text-muted-foreground">Active Subs</p>
                    </div>
                    <div className="p-4 rounded-lg bg-amber-500/10 text-center">
                      <p className="text-3xl font-bold text-amber-600">{stats.mentorshipUsers}</p>
                      <p className="text-sm text-muted-foreground">Premium</p>
                    </div>
                    <div className="p-4 rounded-lg bg-violet-500/10 text-center">
                      <p className="text-3xl font-bold text-violet-600">{stats.totalMessages}</p>
                      <p className="text-sm text-muted-foreground">Messages</p>
                    </div>
                  </div>
                  <div className="mt-6 grid gap-4 grid-cols-1 sm:grid-cols-3">
                    <div className="p-4 rounded-lg border border-border/50">
                      <p className="text-lg font-semibold">{stats.freeUsers}</p>
                      <p className="text-xs text-muted-foreground">Free Users</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border/50">
                      <p className="text-lg font-semibold">{stats.trialSubscriptions}</p>
                      <p className="text-xs text-muted-foreground">Active Trials</p>
                    </div>
                    <div className="p-4 rounded-lg border border-border/50">
                      <p className="text-lg font-semibold">{stats.expiredSubscriptions}</p>
                      <p className="text-xs text-muted-foreground">Expired</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Admin;