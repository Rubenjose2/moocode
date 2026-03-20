import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import AuthScreen from '../screens/AuthScreen';
import ChatListScreen from '../screens/ChatListScreen';
import ChatRoomScreen from '../screens/ChatRoomScreen';
import EncodeScreen from '../screens/EncodeScreen';
import DecodeScreen from '../screens/DecodeScreen';
import colors from '../theme/colors';

type Tab = 'chats' | 'encode' | 'decode';

interface ActiveChat {
  chatId: string;
  recipientName: string;
  recipientUid: string;
}

export default function AppNavigator() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('chats');
  const [activeChat, setActiveChat] = useState<ActiveChat | null>(null);

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <Text style={styles.loadingEmoji}>🐄</Text>
        <Text style={styles.loadingText}>Loading the barn...</Text>
      </View>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  // If in an active chat room
  if (activeChat && activeTab === 'chats') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
        <ChatRoomScreen
          chatId={activeChat.chatId}
          recipientName={activeChat.recipientName}
          onBack={() => setActiveChat(null)}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      
      {/* Screen content */}
      <View style={styles.screenContainer}>
        {activeTab === 'chats' && (
          <ChatListScreen
            onSelectChat={(chatId, recipientName, recipientUid) => {
              setActiveChat({ chatId, recipientName, recipientUid });
            }}
          />
        )}
        {activeTab === 'encode' && <EncodeScreen />}
        {activeTab === 'decode' && <DecodeScreen />}
      </View>

      {/* Tab Bar */}
      <View style={styles.tabBar}>
        <TabButton
          label="Chats"
          emoji="💬"
          active={activeTab === 'chats'}
          onPress={() => { setActiveTab('chats'); setActiveChat(null); }}
        />
        <TabButton
          label="Encode"
          emoji="🐄"
          active={activeTab === 'encode'}
          onPress={() => setActiveTab('encode')}
        />
        <TabButton
          label="Decode"
          emoji="🔓"
          active={activeTab === 'decode'}
          onPress={() => setActiveTab('decode')}
        />
      </View>
    </SafeAreaView>
  );
}

function TabButton({
  label,
  emoji,
  active,
  onPress,
}: {
  label: string;
  emoji: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={[styles.tabBtn, active && styles.tabBtnActive]} onPress={onPress}>
      <Text style={styles.tabEmoji}>{emoji}</Text>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
      {active && <View style={styles.tabIndicator} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingEmoji: { fontSize: 64, marginBottom: 16 },
  loadingText: { color: colors.textSecondary, fontSize: 16 },
  safeArea: { flex: 1, backgroundColor: colors.bg },
  screenContainer: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.bgCard,
    borderTopWidth: 1,
    borderTopColor: colors.bgInput,
    paddingVertical: 6,
    paddingBottom: 4,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    position: 'relative',
  },
  tabBtnActive: {},
  tabEmoji: { fontSize: 22, marginBottom: 2 },
  tabLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
  tabLabelActive: { color: colors.primary },
  tabIndicator: {
    position: 'absolute',
    top: 0,
    width: 32,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
});
