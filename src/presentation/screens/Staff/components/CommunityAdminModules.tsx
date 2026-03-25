import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, TextInput, 
  FlatList, ScrollView, Animated
} from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  Plus, Trash, Save, Send, XCircle, Newspaper, HardHat, Award, Leaf, Bell, CheckCircle, AlertTriangle 
} from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { CommunityTab } from '@presentation/screens/Staff/hooks/useCommunityAdmin';

const STATUS_OPTIONS = ['ongoing', 'planned', 'completed', 'cancelled'];

// ── Shared UI Components ────────────────────────────────────────────────

export const AdminTabHeader: React.FC<{ tab: CommunityTab, setTab: (t: CommunityTab) => void }> = ({ tab, setTab }) => {
  const TabBtn = ({ id, label, icon }: { id: CommunityTab; label: string; icon: React.ReactNode }) => (
    <TouchableOpacity style={[styles.tabBtn, tab === id && styles.tabActive]} onPress={() => setTab(id)}>
      {icon}
      <Text style={[styles.tabText, tab === id && styles.tabTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.tabContainer}>
      <BlurView intensity={60} style={StyleSheet.absoluteFill} tint="light" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScrollArea} contentContainerStyle={styles.tabScrollContent}>
        <TabBtn id="news" label="News" icon={<Newspaper size={14} color={tab === 'news' ? '#fff' : '#757682'} />} />
        <TabBtn id="community_projects" label="Projects" icon={<HardHat size={14} color={tab === 'community_projects' ? '#fff' : '#757682'} />} />
        <TabBtn id="sk_projects" label="SK" icon={<Award size={14} color={tab === 'sk_projects' ? '#fff' : '#757682'} />} />
        <TabBtn id="green" label="Green" icon={<Leaf size={14} color={tab === 'green' ? '#fff' : '#757682'} />} />
        <TabBtn id="alerts" label="Alerts" icon={<Bell size={14} color={tab === 'alerts' ? '#fff' : '#757682'} />} />
      </ScrollView>
    </View>
  );
};

export const FormField = ({ label, value, onChange, placeholder, multiline }: any) => (
  <>
    <Text style={styles.inputLabel}>{label}</Text>
    <TextInput
      style={[styles.input, multiline && styles.textArea]}
      placeholder={placeholder}
      value={value}
      onChangeText={onChange}
      multiline={multiline}
    />
  </>
);

export const StatusPicker = ({ value, onChange }: { value: string; onChange: (s: string) => void }) => (
  <>
    <Text style={styles.inputLabel}>STATUS</Text>
    <View style={styles.statusRow}>
      {STATUS_OPTIONS.map(s => (
        <TouchableOpacity key={s} style={[styles.statusChip, value === s && styles.statusChipActive]} onPress={() => onChange(s)}>
          <Text style={[styles.statusChipText, value === s && styles.statusChipTextActive]}>{s.toUpperCase()}</Text>
        </TouchableOpacity>
      ))}
    </View>
  </>
);

export const AdminItemCard = ({ item, table, color, bg, IconComp, extraBadge, index, deleteRow }: any) => (
  <Animatable.View animation="fadeInUp" duration={500} delay={index * 50} style={styles.itemCard}>
    <View style={[styles.iconBox, { backgroundColor: bg }]}>
      <IconComp size={22} color={color} />
    </View>
    <View style={styles.itemMeta}>
      <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
      {extraBadge && (
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'completed' ? '#e6fcf5' : item.status === 'ongoing' ? '#f0f3ff' : '#fff7e6' }]}>
          <Text style={styles.statusBadgeText}>{item.status?.toUpperCase()}</Text>
        </View>
      )}
      <Text style={styles.itemSub}>{new Date(item.created_at).toLocaleDateString()}</Text>
    </View>
    <TouchableOpacity onPress={() => deleteRow(table, item.id)} style={styles.deleteBtn}>
      <Trash size={16} color="#ba1a1a" />
    </TouchableOpacity>
  </Animatable.View>
);

// ── Tab Modules ────────────────────────────────────────────────────────

export const NewsTab = ({ news, showForm, setShowForm, title, setTitle, desc, setDesc, image, setImage, createNews, deleteRow }: any) => (
  <>
    {showForm ? (
      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>New Article</Text>
          <TouchableOpacity onPress={() => setShowForm(false)}><XCircle size={20} color="#757682" /></TouchableOpacity>
        </View>
        <FormField label="HEADLINE" value={title} onChange={setTitle} placeholder="e.g. Barangay General Assembly" />
        <FormField label="CONTENT / DESCRIPTION" value={desc} onChange={setDesc} placeholder="Full article body..." multiline />
        <FormField label="IMAGE URL (Optional)" value={image} onChange={setImage} placeholder="https://..." />
        <TouchableOpacity style={styles.primaryBtn} onPress={createNews}>
          <Save size={18} color="#fff" /><Text style={styles.primaryBtnText}>Publish Article</Text>
        </TouchableOpacity>
      </View>
    ) : (
      <TouchableOpacity style={[styles.createBtn, { backgroundColor: '#e8edff', borderColor: '#dce1ff' }]} onPress={() => setShowForm(true)}>
        <Plus size={20} color="#00236f" />
        <Text style={[styles.createBtnText, { color: '#00236f' }]}>Publish New Article</Text>
      </TouchableOpacity>
    )}
    <FlatList
      data={news} keyExtractor={i => i.id}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item, index }) => <AdminItemCard item={item} table="barangay_news" color="#00236f" bg="#e8edff" IconComp={Newspaper} index={index} deleteRow={deleteRow} />}
      ListEmptyComponent={<Text style={styles.emptyText}>No news articles published yet.</Text>}
    />
  </>
);

export const ProjectTab = ({ table, items, showForm, setShowForm, title, setTitle, desc, setDesc, image, setImage, status, setStatus, color, bg, btnLabel, IconComp, createProject, deleteRow }: any) => (
  <>
    {showForm ? (
      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>New {btnLabel}</Text>
          <TouchableOpacity onPress={() => setShowForm(false)}><XCircle size={20} color="#757682" /></TouchableOpacity>
        </View>
        <FormField label="PROJECT TITLE" value={title} onChange={setTitle} placeholder="e.g. Road Improvement Phase 2" />
        <FormField label="DESCRIPTION" value={desc} onChange={setDesc} placeholder="Project details..." multiline />
        <FormField label="IMAGE URL (Optional)" value={image} onChange={setImage} placeholder="https://..." />
        <StatusPicker value={status} onChange={setStatus} />
        <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: color }]} onPress={() =>
          createProject(table, title, desc, image, status, () => {
            setTitle(''); setDesc(''); setImage(''); setStatus('ongoing'); setShowForm(false);
          })
        }>
          <Save size={18} color="#fff" /><Text style={styles.primaryBtnText}>Save Project</Text>
        </TouchableOpacity>
      </View>
    ) : (
      <TouchableOpacity style={[styles.createBtn, { backgroundColor: bg, borderColor: bg }]} onPress={() => setShowForm(true)}>
        <Plus size={20} color={color} />
        <Text style={[styles.createBtnText, { color }]}>Add {btnLabel}</Text>
      </TouchableOpacity>
    )}
    <FlatList
      data={items} keyExtractor={i => i.id}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item, index }) => <AdminItemCard item={item} table={table} color={color} bg={bg} IconComp={IconComp} extraBadge index={index} deleteRow={deleteRow} />}
      ListEmptyComponent={<Text style={styles.emptyText}>No {btnLabel.toLowerCase()}s found.</Text>}
    />
  </>
);

export const GreenTab = ({ posts, showForm, setShowForm, title, setTitle, image, setImage, createPost, deleteRow }: any) => (
  <>
    {showForm ? (
      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>New Post</Text>
          <TouchableOpacity onPress={() => setShowForm(false)}><XCircle size={20} color="#757682" /></TouchableOpacity>
        </View>
        <FormField label="POST TITLE" value={title} onChange={setTitle} placeholder="e.g. Urban Gardening 101" />
        <FormField label="IMAGE URL (Optional)" value={image} onChange={setImage} placeholder="https://..." />
        <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: '#006c49' }]} onPress={createPost}>
          <Save size={18} color="#fff" /><Text style={styles.primaryBtnText}>Publish Post</Text>
        </TouchableOpacity>
      </View>
    ) : (
      <TouchableOpacity style={styles.createBtn} onPress={() => setShowForm(true)}>
        <Plus size={20} color="#006c49" />
        <Text style={styles.createBtnText}>Create New Post</Text>
      </TouchableOpacity>
    )}
    <FlatList
      data={posts} keyExtractor={i => i.id}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item, index }) => <AdminItemCard item={item} table="green_corner_posts" color="#006c49" bg="#e6fcf5" IconComp={Leaf} index={index} deleteRow={deleteRow} />}
      ListEmptyComponent={<Text style={styles.emptyText}>No Green Corner posts yet.</Text>}
    />
  </>
);

export const AlertsTab = ({ alerts, showForm, setShowForm, title, setTitle, content, setContent, severity, setSeverity, createAlert, resolveAlert }: any) => (
  <>
    {showForm ? (
      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>Broadcast Alert</Text>
          <TouchableOpacity onPress={() => setShowForm(false)}><XCircle size={20} color="#757682" /></TouchableOpacity>
        </View>
        <Text style={styles.inputLabel}>SEVERITY</Text>
        <View style={styles.statusRow}>
          {(['info', 'warning', 'critical'] as const).map(sev => (
            <TouchableOpacity key={sev} style={[styles.statusChip, severity === sev && (sev === 'critical' ? { backgroundColor: '#ba1a1a' } : sev === 'warning' ? { backgroundColor: '#b45309' } : { backgroundColor: '#0369a1' })]} onPress={() => setSeverity(sev)}>
              <Text style={[styles.statusChipText, severity === sev && { color: '#fff' }]}>{sev.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <FormField label="TITLE" value={title} onChange={setTitle} placeholder="e.g. Water Interruption" />
        <FormField label="MESSAGE" value={content} onChange={setContent} placeholder="Details..." multiline />
        <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: '#ba1a1a' }]} onPress={createAlert}>
          <Send size={18} color="#fff" /><Text style={styles.primaryBtnText}>Broadcast Now</Text>
        </TouchableOpacity>
      </View>
    ) : (
      <TouchableOpacity style={[styles.createBtn, { backgroundColor: '#ffdad6', borderColor: '#ffdad6' }]} onPress={() => setShowForm(true)}>
        <AlertTriangle size={20} color="#ba1a1a" />
        <Text style={[styles.createBtnText, { color: '#ba1a1a' }]}>New Emergency Alert</Text>
      </TouchableOpacity>
    )}
    <FlatList
      data={alerts} keyExtractor={i => i.id}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item, index }) => (
        <Animatable.View animation="fadeInUp" duration={500} delay={index * 50} style={[styles.itemCard, item.severity === 'critical' && { borderLeftWidth: 4, borderLeftColor: '#ba1a1a' }]}>
          <View style={[styles.iconBox, { backgroundColor: item.severity === 'critical' ? '#ffdad6' : item.severity === 'warning' ? '#fff7ed' : '#f0f9ff' }]}>
            <Bell size={20} color={item.severity === 'critical' ? '#ba1a1a' : item.severity === 'warning' ? '#b45309' : '#0369a1'} />
          </View>
          <View style={styles.itemMeta}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemSub} numberOfLines={2}>{item.content}</Text>
            <View style={[styles.statusBadge, { backgroundColor: item.status === 'resolved' ? '#edeef0' : '#ffdad6' }]}>
              <Text style={styles.statusBadgeText}>{item.status?.toUpperCase()}</Text>
            </View>
          </View>
          {item.status === 'active' && (
            <TouchableOpacity onPress={() => resolveAlert(item.id)} style={[styles.deleteBtn, { backgroundColor: '#e6fcf5' }]}>
              <CheckCircle size={16} color="#006c49" />
            </TouchableOpacity>
          )}
        </Animatable.View>
      )}
      ListEmptyComponent={<Text style={styles.emptyText}>No alerts broadcasted.</Text>}
    />
  </>
);

const styles = StyleSheet.create({
  tabContainer: { 
    height: 64, 
    backgroundColor: 'rgba(255,255,255,0.5)', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(0,0,0,0.05)',
    overflow: 'hidden'
  },
  tabScrollArea: { flex: 1 },
  tabScrollContent: { flexDirection: 'row', paddingHorizontal: 16, alignItems: 'center', gap: 10 },
  tabBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, gap: 6, borderRadius: 10, backgroundColor: '#f3f4f6' },
  tabActive: { backgroundColor: '#00236f' },
  tabText: { fontSize: 13, fontWeight: '700', color: '#757682' },
  tabTextActive: { color: '#fff' },
  createBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: '#e6fcf5', borderRadius: 16, gap: 8, borderWidth: 1, borderColor: '#e6fcf5', marginBottom: 8 },
  createBtnText: { fontSize: 14, fontWeight: '800', color: '#006c49' },
  listContainer: { paddingBottom: 120, gap: 12 },
  itemCard: { backgroundColor: '#fff', padding: 16, borderRadius: 16, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.03, shadowRadius: 6, elevation: 1 },
  iconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  itemMeta: { flex: 1, marginLeft: 14, marginRight: 12, gap: 4 },
  itemTitle: { fontSize: 14, fontWeight: '800', color: '#191c1e' },
  itemSub: { fontSize: 11, color: '#757682', fontWeight: '600' },
  deleteBtn: { padding: 8, backgroundColor: '#ffdad6', borderRadius: 8 },
  emptyText: { textAlign: 'center', color: '#757682', fontSize: 14, marginTop: 40 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusBadgeText: { fontSize: 9, fontWeight: '900', color: '#444651', letterSpacing: 0.5 },
  statusRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 4 },
  statusChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: '#f3f4f6', borderWidth: 1, borderColor: '#edeef0' },
  statusChipActive: { backgroundColor: '#00236f', borderColor: '#00236f' },
  statusChipText: { fontSize: 11, fontWeight: '800', color: '#757682' },
  statusChipTextActive: { color: '#fff' },
  formCard: { backgroundColor: '#fff', padding: 20, borderRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2, marginBottom: 16 },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  formTitle: { fontSize: 17, fontWeight: '800', color: '#001d4a' },
  inputLabel: { fontSize: 10, fontWeight: '900', color: '#757682', letterSpacing: 1, marginBottom: 8, marginTop: 14 },
  input: { backgroundColor: '#f8f9fb', borderWidth: 1, borderColor: '#edeef0', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: '#191c1e' },
  textArea: { height: 90, textAlignVertical: 'top' },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#006c49', padding: 16, borderRadius: 12, gap: 8, marginTop: 20 },
  primaryBtnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
});
