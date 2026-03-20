import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
  getDoc,
  getDocs,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import colors from '../theme/colors';

interface Conversation {
  id: string;
  participants: string[];
  participantNames: Record<string, string>;
  lastMoo?: string;
  lastAt?: any;
}

interface ChatListScreenProps {
  onSelectChat: (chatId: string, recipientName: string, recipientUid: string) => void;
}

export default function ChatListScreen({ onSelectChat }: ChatListScreenProps) {
  const { user, logout } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [contactEmail, setContactEmail] = useState('');
  const [addingContact, setAddingContact] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const q = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', user.uid),
      orderBy('lastAt', 'desc')
    );
    
    const unsub = onSnapshot(q, (snap) => {
      const convs: Conversation[] = snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
      } as Conversation));
      setConversations(convs);
      setLoading(false);
    }, (err) => {
      console.warn('Chat list error:', err);
      setLoading(false);
    });
    
    return unsub;
  }, [user]);

  const startChat = async () => {
    if (!contactEmail.trim() || !user) return;
    setAddingContact(true);
    
    try {
      // Find user by email
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', contactEmail.trim().toLowerCase()));
      const snap = await getDocs(q);
      
      if (snap.empty) {
        Alert.alert('Moo!', 'No user found with that email 🐄\nAre they in the herd?');
        return;
      }
      
      const contactDoc = snap.docs[0];
      const contactUid = contactDoc.id;
      const contactName = contactDoc.data().displayName || 'Unknown Cow';
      
      if (contactUid === user.uid) {
        Alert.alert('Moo!', "You can't moo yourself! (or can you?)");
        return;
      }
      
      // Check if conversation already exists
      const existingConv = conversations.find(c =>
        c.participants.includes(contactUid)
      );
      
      if (existingConv) {
        setModalVisible(false);
        setContactEmail('');
        onSelectChat(existingConv.id, contactName, contactUid);
        return;
      }
      
      // Create new conversation
      const convRef = await addDoc(collection(db, 'conversations'), {
        participants: [user.uid, contactUid],
        participantNames: {
          [user.uid]: user.displayName || 'You',
          [contactUid]: contactName,
        },
        createdAt: serverTimestamp(),
        lastAt: serverTimestamp(),
        lastMoo: '',
      });
      
      setModalVisible(false);
      setContactEmail('');
      onSelectChat(convRef.id, contactName, contactUid);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not start chat');
    } finally {
      setAddingContact(false);
    }
  };

  const getOtherParticipantName = (conv: Conversation): string => {
    if (!user) return 'Unknown';
    const otherUid = conv.participants.find(p => p !== user.uid);
    if (!otherUid) return 'Unknown';
    return conv.participantNames?.[otherUid] || 'Unknown Cow';
  };

  const getOtherParticipantUid = (conv: Conversation): string => {
    if (!user) return '';
    return conv.participants.find(p => p !== user.uid) || '';
  };

  const renderItem = ({ item }: { item: Conversation }) => {
    const name = getOtherParticipantName(item);
    const otherUid = getOtherParticipantUid(item);
    return (
      <TouchableOpacity
        style={styles.chatItem}
        onPress={() => onSelectChat(item.id, name, otherUid)}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.chatInfo}>
          <Text style={styles.chatName}>{name}</Text>
          <Text style={styles.chatLastMoo} numberOfLines={1}>
            {item.lastMoo ? `🐄 ${item.lastMoo.substring(0, 30)}...` : 'No moos yet...'}
          </Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🐄 MooCode</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
            <Text style={styles.addBtnText}>+ Chat</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={logout}>
            <Text style={styles.logoutText}>Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : conversations.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🐄</Text>
          <Text style={styles.emptyTitle}>No moos yet!</Text>
          <Text style={styles.emptySubtitle}>Start a new chat to begin mooing</Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={() => setModalVisible(true)}>
            <Text style={styles.emptyBtnText}>Start Mooing</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      {/* New Chat Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>🐮 New Moo Chat</Text>
            <Text style={styles.modalSubtitle}>Enter contact's email</Text>
            
            <TextInput
              style={styles.modalInput}
              value={contactEmail}
              onChangeText={setContactEmail}
              placeholder="friend@barn.com"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoFocus
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnSecondary]}
                onPress={() => { setModalVisible(false); setContactEmail(''); }}
              >
                <Text style={styles.modalBtnSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnPrimary]}
                onPress={startChat}
                disabled={addingContact}
              >
                {addingContact ? (
                  <ActivityIndicator color={colors.textPrimary} />
                ) : (
                  <Text style={styles.modalBtnText}>Start Chat</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 20,
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.bgInput,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: colors.textPrimary },
  headerActions: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  addBtn: { backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  addBtnText: { color: colors.textPrimary, fontWeight: '700', fontSize: 13 },
  logoutText: { color: colors.textMuted, fontSize: 13 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 24 },
  emptyBtn: { backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 14 },
  emptyBtnText: { color: colors.textPrimary, fontWeight: '700', fontSize: 15 },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.bgCard,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: { color: colors.textPrimary, fontSize: 20, fontWeight: '700' },
  chatInfo: { flex: 1 },
  chatName: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  chatLastMoo: { fontSize: 13, color: colors.textMuted },
  chevron: { color: colors.textMuted, fontSize: 24 },
  separator: { height: 1, backgroundColor: colors.bgInput + '66' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#000000aa' },
  modalCard: {
    backgroundColor: colors.bgCard,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 22, fontWeight: '800', color: colors.textPrimary, marginBottom: 4 },
  modalSubtitle: { fontSize: 14, color: colors.textMuted, marginBottom: 20 },
  modalInput: {
    backgroundColor: colors.bgInput,
    color: colors.textPrimary,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.textMuted + '33',
  },
  modalActions: { flexDirection: 'row', gap: 12 },
  modalBtn: { flex: 1, borderRadius: 12, padding: 14, alignItems: 'center' },
  modalBtnPrimary: { backgroundColor: colors.primary },
  modalBtnSecondary: { backgroundColor: colors.bgInput },
  modalBtnText: { color: colors.textPrimary, fontWeight: '700', fontSize: 15 },
  modalBtnSecondaryText: { color: colors.textSecondary, fontWeight: '600', fontSize: 15 },
});
