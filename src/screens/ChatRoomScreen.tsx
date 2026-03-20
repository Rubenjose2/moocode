import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { encode, decode, prettifyMoo, toSoundTokens } from '../lib/mooAlphabet';
import { playSoundTokens, stopPlayback, initAudio } from '../lib/audioPlayer';
import colors from '../theme/colors';

interface Message {
  id: string;
  senderUid: string;
  senderName: string;
  moo: string;       // The moo-encoded content
  plainText: string; // Original plaintext (shown to sender for convenience)
  createdAt: any;
}

interface ChatRoomProps {
  chatId: string;
  recipientName: string;
  onBack: () => void;
}

export default function ChatRoomScreen({ chatId, recipientName, onBack }: ChatRoomProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showDecoded, setShowDecoded] = useState<Record<string, boolean>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'conversations', chatId, 'messages'),
      orderBy('createdAt', 'asc')
    );
    
    const unsub = onSnapshot(q, (snap) => {
      const msgs: Message[] = snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
      } as Message));
      setMessages(msgs);
      setLoading(false);
    });
    
    return unsub;
  }, [chatId]);

  const sendMessage = async () => {
    if (!inputText.trim() || !user) return;
    setSending(true);
    
    try {
      const plainText = inputText.trim();
      const mooEncoded = encode(plainText);
      
      await addDoc(collection(db, 'conversations', chatId, 'messages'), {
        senderUid: user.uid,
        senderName: user.displayName || 'Unknown Cow',
        moo: mooEncoded,
        plainText: plainText,
        createdAt: serverTimestamp(),
      });
      
      // Update conversation's last message
      await updateDoc(doc(db, 'conversations', chatId), {
        lastMoo: mooEncoded.substring(0, 60),
        lastAt: serverTimestamp(),
      });
      
      setInputText('');
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (e: any) {
      Alert.alert('Send failed', e.message);
    } finally {
      setSending(false);
    }
  };

  const toggleDecoded = (msgId: string) => {
    setShowDecoded(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const playMessage = async (msg: Message) => {
    if (playingId === msg.id) {
      stopPlayback();
      setPlayingId(null);
      return;
    }
    await initAudio();
    setPlayingId(msg.id);
    const tokens = toSoundTokens(msg.moo);
    try {
      await playSoundTokens(tokens);
    } finally {
      setPlayingId(null);
    }
  };

  const isMine = (msg: Message) => msg.senderUid === user?.uid;

  const renderMessage = ({ item }: { item: Message }) => {
    const mine = isMine(item);
    const decoded = showDecoded[item.id];
    const isPlaying = playingId === item.id;

    return (
      <View style={[styles.msgWrapper, mine ? styles.msgWrapperRight : styles.msgWrapperLeft]}>
        <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
          {/* Moo display */}
          <Text style={[styles.mooText, mine ? styles.mooTextMine : styles.mooTextTheirs]}>
            {prettifyMoo(item.moo)}
          </Text>
          
          {/* Decoded text (toggle) */}
          {decoded && (
            <View style={styles.decodedContainer}>
              <Text style={styles.decodedText}>
                "{mine ? item.plainText : decode(item.moo)}"
              </Text>
            </View>
          )}
          
          {/* Actions */}
          <View style={styles.msgActions}>
            <TouchableOpacity onPress={() => toggleDecoded(item.id)} style={styles.msgAction}>
              <Text style={styles.msgActionText}>{decoded ? '🔒 Hide' : '🔓 Decode'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => playMessage(item)} style={styles.msgAction}>
              <Text style={styles.msgActionText}>{isPlaying ? '⏹ Stop' : '▶️ Moo'}</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <Text style={styles.msgMeta}>
          {mine ? 'You' : item.senderName}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>‹ Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerName}>{recipientName}</Text>
          <Text style={styles.headerSubtitle}>🐄 Mooing in secret</Text>
        </View>
        <View style={{ width: 60 }} />
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : messages.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🐮</Text>
          <Text style={styles.emptyText}>No moos yet!{'\n'}Send the first one below 👇</Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      {/* Input */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type in English, send as moo..."
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={200}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!inputText.trim() || sending) && styles.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={!inputText.trim() || sending}
        >
          {sending ? (
            <ActivityIndicator color={colors.textPrimary} size="small" />
          ) : (
            <Text style={styles.sendBtnText}>🐄</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 20,
    backgroundColor: colors.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: colors.bgInput,
  },
  backBtn: { width: 60 },
  backBtnText: { color: colors.primary, fontSize: 18, fontWeight: '600' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerName: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  headerSubtitle: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyEmoji: { fontSize: 56, marginBottom: 12 },
  emptyText: { color: colors.textMuted, fontSize: 15, textAlign: 'center', lineHeight: 24 },
  messageList: { padding: 16, paddingBottom: 8 },
  msgWrapper: { marginBottom: 12 },
  msgWrapperLeft: { alignItems: 'flex-start' },
  msgWrapperRight: { alignItems: 'flex-end' },
  bubble: {
    maxWidth: '82%',
    borderRadius: 16,
    padding: 12,
  },
  bubbleMine: {
    backgroundColor: colors.bubbleSent,
    borderBottomRightRadius: 4,
  },
  bubbleTheirs: {
    backgroundColor: colors.bubbleReceived,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.bgInput,
  },
  mooText: { fontSize: 20, lineHeight: 30, marginBottom: 6 },
  mooTextMine: { color: colors.bubbleSentText },
  mooTextTheirs: { color: colors.bubbleReceivedText },
  decodedContainer: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    padding: 8,
    marginBottom: 6,
  },
  decodedText: { color: colors.accentLight, fontSize: 13, fontStyle: 'italic' },
  msgActions: { flexDirection: 'row', gap: 12 },
  msgAction: {},
  msgActionText: { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  msgMeta: { fontSize: 11, color: colors.textMuted, marginTop: 4, marginHorizontal: 4 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: colors.bgCard,
    borderTopWidth: 1,
    borderTopColor: colors.bgInput,
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: colors.bgInput,
    color: colors.textPrimary,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.textMuted + '33',
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnText: { fontSize: 22 },
});
