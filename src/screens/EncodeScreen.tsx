import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Share,
  Platform,
} from 'react-native';
import { encode, toSoundTokens, prettifyMoo } from '../lib/mooAlphabet';
import { playSoundTokens, stopPlayback, initAudio } from '../lib/audioPlayer';
import colors from '../theme/colors';

export default function EncodeScreen() {
  const [inputText, setInputText] = useState('');
  const [mooResult, setMooResult] = useState('');
  const [prettyMoo, setPrettyMoo] = useState('');
  const [playing, setPlaying] = useState(false);
  const [activeTokenIndex, setActiveTokenIndex] = useState(-1);

  const handleEncode = useCallback(() => {
    if (!inputText.trim()) {
      Alert.alert('Moo?', 'Type something to encode first! 🐄');
      return;
    }
    const encoded = encode(inputText.trim());
    setMooResult(encoded);
    setPrettyMoo(prettifyMoo(encoded));
  }, [inputText]);

  const handlePlay = async () => {
    if (!mooResult) {
      Alert.alert('Moo!', 'Encode something first!');
      return;
    }
    if (playing) {
      stopPlayback();
      setPlaying(false);
      setActiveTokenIndex(-1);
      return;
    }
    
    await initAudio();
    const tokens = toSoundTokens(mooResult);
    setPlaying(true);
    setActiveTokenIndex(0);
    
    try {
      await playSoundTokens(tokens, (index) => {
        setActiveTokenIndex(index);
      });
    } finally {
      setPlaying(false);
      setActiveTokenIndex(-1);
    }
  };

  const handleShare = async () => {
    if (!mooResult) return;
    try {
      await Share.share({
        message: `🐄 MooCode Message:\n${mooResult}\n\nDecoded: "${inputText}"\n\n(Get MooCode app to decode!)`,
      });
    } catch (e) {
      console.warn('Share error:', e);
    }
  };

  const handleClear = () => {
    setInputText('');
    setMooResult('');
    setPrettyMoo('');
    stopPlayback();
    setPlaying(false);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>🐄 Encode</Text>
      <Text style={styles.subtitle}>Text → Moo sequence</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Your message</Text>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type something to moo-ify..."
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={3}
          maxLength={200}
        />
        <Text style={styles.charCount}>{inputText.length}/200</Text>
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={handleEncode}>
          <Text style={styles.btnText}>🐮 Encode!</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={handleClear}>
          <Text style={styles.btnTextSecondary}>Clear</Text>
        </TouchableOpacity>
      </View>

      {mooResult ? (
        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>Moo Sequence</Text>
          <Text style={styles.prettyMoo}>{prettyMoo}</Text>
          
          <View style={styles.rawSection}>
            <Text style={styles.rawLabel}>Raw (for sharing)</Text>
            <Text style={styles.rawMoo} selectable>{mooResult}</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, playing ? styles.actionBtnStop : styles.actionBtnPlay]}
              onPress={handlePlay}
            >
              {playing ? (
                <Text style={styles.actionBtnText}>⏹ Stop</Text>
              ) : (
                <Text style={styles.actionBtnText}>▶️ Play Moos</Text>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.actionBtn, styles.actionBtnShare]} onPress={handleShare}>
              <Text style={styles.actionBtnText}>📤 Share</Text>
            </TouchableOpacity>
          </View>

          {playing && (
            <View style={styles.playingIndicator}>
              <Text style={styles.playingText}>🐄 Mooing... 🐄</Text>
            </View>
          )}
        </View>
      ) : null}

      <View style={styles.referenceCard}>
        <Text style={styles.referenceTitle}>MooCode Key</Text>
        <Text style={styles.referenceText}>🐄 = short moo (m){'\n'}🐮 = long moo (M){'\n'}Letters separated by spaces{'\n'}Words separated by ~~~</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 24 },
  section: { marginBottom: 16 },
  label: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: 8 },
  input: {
    backgroundColor: colors.bgCard,
    color: colors.textPrimary,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: colors.bgInput,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  charCount: { color: colors.textMuted, fontSize: 11, textAlign: 'right', marginTop: 4 },
  buttonRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  btn: { flex: 1, borderRadius: 12, padding: 14, alignItems: 'center' },
  btnPrimary: { backgroundColor: colors.primary },
  btnSecondary: { backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.textMuted + '44' },
  btnText: { color: colors.textPrimary, fontSize: 16, fontWeight: '700' },
  btnTextSecondary: { color: colors.textSecondary, fontSize: 16, fontWeight: '600' },
  resultCard: {
    backgroundColor: colors.bgCard,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.primary + '44',
  },
  resultLabel: { color: colors.accent, fontSize: 12, fontWeight: '700', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  prettyMoo: { fontSize: 28, textAlign: 'center', marginBottom: 16, lineHeight: 40 },
  rawSection: { backgroundColor: colors.bgInput + '66', borderRadius: 8, padding: 12, marginBottom: 16 },
  rawLabel: { color: colors.textMuted, fontSize: 11, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  rawMoo: { color: colors.textSecondary, fontSize: 12, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, borderRadius: 10, padding: 12, alignItems: 'center' },
  actionBtnPlay: { backgroundColor: colors.success },
  actionBtnStop: { backgroundColor: colors.error },
  actionBtnShare: { backgroundColor: colors.bgInput },
  actionBtnText: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  playingIndicator: { marginTop: 12, alignItems: 'center' },
  playingText: { color: colors.accent, fontSize: 16, fontWeight: '700' },
  referenceCard: {
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.accent + '33',
  },
  referenceTitle: { color: colors.accent, fontSize: 14, fontWeight: '700', marginBottom: 8 },
  referenceText: { color: colors.textSecondary, fontSize: 13, lineHeight: 22 },
});


