import React from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  ChevronLeft, HardHat, Award
} from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';
import { TouchableOpacity, Text } from 'react-native';

// Hook & Modules
import { useCommunityAdmin } from '../hooks/useCommunityAdmin';
import { AdminTabHeader, NewsTab, ProjectTab, GreenTab, AlertsTab } from '../components/CommunityAdminModules';

export default function CommunityAdmin({ onBack }: { onBack: () => void }) {
  const {
    tab, setTab,
    news, showNewsForm, setShowNewsForm, newsTitle, setNewsTitle, newsDesc, setNewsDesc, newsImage, setNewsImage,
    projects, showProjForm, setShowProjForm, projTitle, setProjTitle, projDesc, setProjDesc, projImage, setProjImage, projStatus, setProjStatus,
    skItems, showSkForm, setShowSkForm, skTitle, setSkTitle, skDesc, setSkDesc, skImage, setSkImage, skStatus, setSkStatus,
    posts, showPostForm, setShowPostForm, postTitle, setPostTitle, postImage, setPostImage,
    alerts, showAlertForm, setShowAlertForm, alertTitle, setAlertTitle, alertContent, setAlertContent, alertSeverity, setAlertSeverity,
    deleteRow, createNews, createProject, createPost, createAlert, resolveAlert
  } = useCommunityAdmin();

  return (
    <Animatable.View animation="fadeIn" duration={800} style={styles.container}>
      <View style={styles.topAppBar}>
        <BlurView intensity={80} style={StyleSheet.absoluteFill} tint="light" />
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ChevronLeft size={24} color="#001d4a" />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Community Board</Text>
        <View style={{ width: 40 }} />
      </View>

      <AdminTabHeader tab={tab} setTab={setTab} />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={styles.content}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {tab === 'news' && (
          <NewsTab 
            news={news} showForm={showNewsForm} setShowForm={setShowNewsForm}
            title={newsTitle} setTitle={setNewsTitle} desc={newsDesc} setDesc={setNewsDesc}
            image={newsImage} setImage={setNewsImage} createNews={createNews} deleteRow={deleteRow}
          />
        )}
        
        {tab === 'community_projects' && (
          <ProjectTab 
            table="community_projects" items={projects}
            showForm={showProjForm} setShowForm={setShowProjForm}
            title={projTitle} setTitle={setProjTitle} desc={projDesc} setDesc={setProjDesc}
            image={projImage} setImage={setProjImage} status={projStatus} setStatus={setProjStatus}
            color="#00236f" bg="#e8edff" btnLabel="Community Project" IconComp={HardHat}
            createProject={createProject} deleteRow={deleteRow}
          />
        )}

        {tab === 'sk_projects' && (
          <ProjectTab 
            table="sk_projects" items={skItems}
            showForm={showSkForm} setShowForm={setShowSkForm}
            title={skTitle} setTitle={setSkTitle} desc={skDesc} setDesc={setSkDesc}
            image={skImage} setImage={setSkImage} status={skStatus} setStatus={setSkStatus}
            color="#ba1a1a" bg="#ffdad6" btnLabel="SK Project" IconComp={Award}
            createProject={createProject} deleteRow={deleteRow}
          />
        )}

        {tab === 'green' && (
          <GreenTab 
            posts={posts} showForm={showPostForm} setShowForm={setShowPostForm}
            title={postTitle} setTitle={setPostTitle} image={postImage} setImage={setPostImage}
            createPost={createPost} deleteRow={deleteRow}
          />
        )}

        {tab === 'alerts' && (
          <AlertsTab 
            alerts={alerts} showForm={showAlertForm} setShowForm={setShowAlertForm}
            title={alertTitle} setTitle={setAlertTitle} content={alertContent} setContent={setAlertContent}
            severity={alertSeverity} setSeverity={setAlertSeverity}
            createAlert={createAlert} resolveAlert={resolveAlert}
          />
        )}
      </KeyboardAvoidingView>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  topAppBar: { 
    height: 60, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16, 
    backgroundColor: 'rgba(255,255,255,0.7)', 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(0,0,0,0.05)' 
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  appBarTitle: { fontSize: 16, fontWeight: '800', color: '#001d4a' },
  content: { flex: 1, padding: 20 },
});
