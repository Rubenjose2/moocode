import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { decode, toSoundTokens } from '../lib/mooAlphabet';
import { playSoundTokens, stopPlayback, initAudio } from '../lib/audioPlayer';
import colors from '../theme/colors';

export default function DecodeScreen() {
  const [inputMoo, setInputMoo] = useState('');
  const [decodedText, setDecodedText] = useState('');
  const [playing, setPlaying] = useState(false);

  const handleDecode = useCallback(() => {
    const trimmed = inputMoo.trim();
    if (!trimmed) {
      Alert.alert('Moo?', 'Paste a moo sequence first! 🐮');
      return;
    }
    const result = decode(trimmed);
    setDecodedText(result);
  }, [inputMoo]);

  const handlePlay = async () => {
    if (!inputMoo.trim()) {
      Alert.alert('Moo!', 'Enter a sequence first!');
      return;
    }
    if (playing) {
      stopPlayback();
      setPlaying(false);
      return;
    }
    await initAudio();
    const tokens = toSoundTokens(inputMoo.trim());
    setPlaying(true);
    try {
      await playSoundTokens(tokens);
    } finally {
      setPlaying(false);
    }
  };

  const handleClear = () => {
    setInputMoo('');
    setDecodedText('');
    stopPlayback();
    setPlaying(false);
  };

  const sampleMoo = 'm M | M M M | M M | M m M M | m M M M';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>🔓 Decode</Text>
      <Text style={styles.subtitle}>Moo sequence → Text</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Paste moo sequence</Text>
        <TextInput
          style={[styles.input, { fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' }]}
          value={inputMoo}
          onChangeText={setInputMoo}
          placeholder="m M | M m m | m m..."
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={4}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <TouchableOpacity style={styles.sampleBtn} onPress={() => setInputMoo(sampleMoo)}>
        <Text style={styles.sampleBtnText}>Try sample: "{sampleMoo.substring(0, 24)}..."</Text>
      </TouchableOpacity>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={handleDecode}>
          <Text style={styles.btnText}>🐄 Decode!</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnSecondary]} onPress={handleClear}>
          <Text style={styles.btnTextSecondary}>Clear</Text>
        </TouchableOpacity>
      </View>

      {decodedText ? (
        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>Decoded Message</Text>
          <Text style={styles.decodedText} selectable>{decodedText}</Text>
          
          <TouchableOpacity
            style={[styles.playBtn, playing ? styles.playBtnStop : styles.playBtnPlay]}
            onPress={handlePlay}
          >
            <Text style={styles.playBtnText}>
              {playing ? '⏹ Stop Moos' : '▶️ Hear the Moos'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.helpCard}>
        <Text style={styles.helpTitle}>How to decode manually</Text>
        <Text style={styles.helpText}>
          {'m'} = short moo{'\n'}
          {'M'} = long moo{'\n'}
          {'|'} = letter separator{'\n'}
          {'~'} = word separator{'\n\n'}
          Example: {'"'}m M{'"}'}= A, {'"'}M M{'"}'}= M, {'"'}M{'"'} = T
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, textAlign: 'center' },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: 24 },
  section: { marginBottom: 8 },
  label: { color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: 8 },
  input: {
    backgroundColor: colors.bgCard,
    color: colors.textPrimary,
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    borderWidth: 1,
    borderColor: colors.bgInput,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  sampleBtn: {
    marginBottom: 16,
    padding: 8,
  },
  sampleBtnText: { color: colors.accent, fontSize: 12 },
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
    borderColor: colors.success + '44',
  },
  resultLabel: { color: colors.success, fontSize: 12, fontWeight: '700', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 },
  decodedText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  playBtn: { borderRadius: 10, padding: 12, alignItems: 'center' },
  playBtnPlay: { backgroundColor: colors.success },
  playBtnStop: { backgroundColor: colors.error },
  playBtnText: { color: colors.textPrimary, fontWeight: '700', fontSize: 15 },
  helpCard: {
    backgroundColor: colors.bgCard,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.textMuted + '22',
  },
  helpTitle: { color: colors.textSecondary, fontSize: 14, fontWeight: '700', marginBottom: 8 },
  helpText: { color: colors.textMuted, fontSize: 13, lineHeight: 22 },
});
