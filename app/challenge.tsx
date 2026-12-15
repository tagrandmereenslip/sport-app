import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button3D } from '../components/Button3D';
import { CloseIcon } from '../components/Icons';
import { Tile } from '../components/Tile';
import { CHALLENGE_XP } from '../data';
import { useApp } from '../store';
import { colors, font } from '../theme';

const DURATION = 120; // secondes

type Phase = 'idle' | 'running' | 'finished' | 'claimed';

export default function Challenge() {
  const router = useRouter();
  const { completeChallenge } = useApp();
  const [phase, setPhase] = useState<Phase>('idle');
  const [endAt, setEndAt] = useState(0);
  const [left, setLeft] = useState(DURATION);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) setPhase('finished');
    }, 250);
    return () => clearInterval(id);
  }, [phase, endAt]);

  const start = () => {
    setEndAt(Date.now() + DURATION * 1000);
    setLeft(DURATION);
    setPhase('running');
  };
  const abort = () => {
    setPhase('idle');
    setLeft(DURATION);
  };
  const claim = () => {
    completeChallenge();
    setPhase('claimed');
  };

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Fermer le défi" hitSlop={12} style={s.close}>
          <CloseIcon color={colors.muted} />
        </Pressable>
      </View>

      <View style={s.body}>
        <Text style={s.label}>Défi express</Text>
        <Text style={s.title}>Gainage max</Text>
        <Tile radius={[28, 8, 28, 8]} style={s.timerTile}>
          <Text style={s.timer} accessibilityLiveRegion="polite">
            {mm}:{ss}
          </Text>
        </Tile>
        <Text style={s.hint}>
          {phase === 'idle' && 'Tiens la planche 2 minutes. Fais des pauses si besoin, mais le chrono continue.'}
          {phase === 'running' && 'Dos droit, abdos serrés. Respire.'}
          {phase === 'finished' && 'Bravo, c\'est terminé !'}
          {phase === 'claimed' && `+${CHALLENGE_XP} XP ajoutés. À demain pour un nouveau défi.`}
        </Text>
      </View>

      <View style={s.footer}>
        {phase === 'idle' && <Button3D label="Démarrer" bg={colors.blueBtn} bgDark={colors.blueBtnDark} textColor={colors.blueText} onPress={start} />}
        {phase === 'running' && <Button3D label="Abandonner" bg={colors.chip} bgDark={colors.border} textColor={colors.text} onPress={abort} />}
        {phase === 'finished' && <Button3D label={`Récupérer +${CHALLENGE_XP} XP`} bg={colors.green} bgDark={colors.greenDark} textColor={colors.greenText} onPress={claim} />}
        {phase === 'claimed' && <Button3D label="Retour à l'accueil" bg={colors.green} bgDark={colors.greenDark} textColor={colors.greenText} onPress={() => router.replace('/')} />}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingTop: 8 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, padding: 24, justifyContent: 'center', gap: 12 },
  label: { fontFamily: font.xbold, fontSize: 13, color: colors.muted, textTransform: 'uppercase', letterSpacing: 1, textAlign: 'center' },
  title: { fontFamily: font.black, fontSize: 32, color: colors.title, textAlign: 'center' },
  timerTile: { paddingVertical: 36, alignItems: 'center', marginVertical: 12 },
  timer: { fontFamily: font.black, fontSize: 72, color: colors.blue, letterSpacing: 2 },
  hint: { fontFamily: font.xbold, fontSize: 16, color: colors.text, textAlign: 'center', minHeight: 48 },
  footer: { padding: 16 },
});
