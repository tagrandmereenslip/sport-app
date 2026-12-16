import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { Button3D } from '../components/Button3D';
import { CheckIcon } from '../components/Icons';
import { ScreenHeader } from '../components/ScreenHeader';
import { Tile } from '../components/Tile';
import { XP_BONUS_ALL, XP_PER_EXERCISE } from '../data';
import { success, tap } from '../haptics';
import type { WorkoutResult } from '../logic';
import { useApp } from '../store';
import { colors, font } from '../theme';

export default function SessionScreen() {
  const router = useRouter();
  const { finishWorkout, program, settings } = useApp();
  const [doneIds, setDoneIds] = useState<string[]>([]);
  const [result, setResult] = useState<WorkoutResult | null>(null);
  const workoutId = useRef(`workout-${Date.now()}`).current;

  const toggleExercise = (id: string) => {
    if (result) return;
    tap(settings.haptics);
    setDoneIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const possibleXp =
    doneIds.length * XP_PER_EXERCISE +
    (doneIds.length === program.exercises.length ? XP_BONUS_ALL : 0);

  const completeSession = () => {
    const saved = finishWorkout(program, doneIds, workoutId);
    if (saved) {
      setResult(saved);
      success(settings.haptics);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Séance" back />

        {result ? (
          <View style={styles.finishedWrap}>
            <Tile style={styles.finishedTile}>
              <Text style={styles.finishedEyebrow}>SÉANCE ENREGISTRÉE</Text>
              <Text style={styles.finishedTitle}>Bien joué !</Text>
              <Text style={styles.finishedXp}>+{result.xpGained} XP</Text>
              <Text style={styles.finishedText}>
                {result.doneCount} exercice{result.doneCount > 1 ? 's' : ''} validé{result.doneCount > 1 ? 's' : ''}.
                Ta progression a été sauvegardée.
              </Text>
              <Button3D
                label="Retour à l'accueil"
                bg={colors.green}
                bgDark={colors.greenDark}
                textColor={colors.greenText}
                onPress={() => router.replace('/')}
              />
            </Tile>
          </View>
        ) : (
          <>
            <View style={styles.intro}>
              <Text style={styles.eyebrow}>{program.type.toUpperCase()} · {program.minutes} MIN</Text>
              <Text style={styles.title}>{program.title.replace('\n', ' ')}</Text>
              <Text style={styles.subtitle}>
                Coche les exercices au fur et à mesure. Adapte la séance à ton niveau et fais une pause si nécessaire.
              </Text>
            </View>

            <View style={styles.progressRow}>
              <Text style={styles.progressText}>
                {doneIds.length}/{program.exercises.length} terminés
              </Text>
              <Text style={styles.progressXp}>+{possibleXp} XP</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${(doneIds.length / program.exercises.length) * 100}%` },
                ]}
              />
            </View>

            <View style={styles.exerciseList}>
              {program.exercises.map((exercise, index) => {
                const checked = doneIds.includes(exercise.id);
                return (
                  <Pressable
                    key={exercise.id}
                    onPress={() => toggleExercise(exercise.id)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked, disabled: !!result }}
                    style={({ pressed }) => [
                      styles.exerciseRow,
                      checked && styles.exerciseRowChecked,
                      pressed && styles.exercisePressed,
                    ]}
                  >
                    <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                      {checked ? <CheckIcon color={colors.greenText} size={17} /> : null}
                    </View>
                    <View style={styles.exerciseCopy}>
                      <Text style={[styles.exerciseName, checked && styles.exerciseNameChecked]}>
                        {index + 1}. {exercise.name}
                      </Text>
                      <Text style={styles.exerciseDetail}>{exercise.detail}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Button3D
              label={`Terminer · +${possibleXp} XP`}
              bg={colors.green}
              bgDark={colors.greenDark}
              textColor={colors.greenText}
              disabled={doneIds.length === 0}
              onPress={completeSession}
            />
            <Text style={styles.footerNote}>
              Tu peux valider les exercices réalisés : il n'est pas nécessaire de tout cocher.
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 18, paddingBottom: 32, gap: 16, maxWidth: 720, width: '100%', alignSelf: 'center', flexGrow: 1 },
  intro: { gap: 6, marginTop: 8 },
  eyebrow: { color: colors.muted, fontFamily: font.xbold, fontSize: 11, letterSpacing: 1 },
  title: { color: colors.title, fontFamily: font.black, fontSize: 28 },
  subtitle: { color: colors.soft, fontFamily: font.bold, fontSize: 13, lineHeight: 19 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: -9 },
  progressText: { color: colors.text, fontFamily: font.xbold, fontSize: 13 },
  progressXp: { color: colors.green, fontFamily: font.black, fontSize: 13 },
  progressTrack: { height: 8, backgroundColor: colors.track, borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.green, borderRadius: 999 },
  exerciseList: { gap: 9 },
  exerciseRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1.5, borderRadius: 15, padding: 13 },
  exerciseRowChecked: { borderColor: colors.greenDark, backgroundColor: '#1C2A22' },
  exercisePressed: { opacity: 0.78 },
  checkbox: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: colors.green, borderColor: colors.green },
  exerciseCopy: { flex: 1, gap: 3 },
  exerciseName: { color: colors.title, fontFamily: font.xbold, fontSize: 14 },
  exerciseNameChecked: { color: colors.green },
  exerciseDetail: { color: colors.muted, fontFamily: font.bold, fontSize: 12 },
  footerNote: { color: colors.muted, fontFamily: font.bold, fontSize: 11, textAlign: 'center', lineHeight: 16 },
  finishedWrap: { flex: 1, justifyContent: 'center' },
  finishedTile: { padding: 22, gap: 12, alignItems: 'center' },
  finishedEyebrow: { color: colors.green, fontFamily: font.black, fontSize: 11, letterSpacing: 1 },
  finishedTitle: { color: colors.title, fontFamily: font.black, fontSize: 30 },
  finishedXp: { color: colors.blue, fontFamily: font.black, fontSize: 32 },
  finishedText: { color: colors.soft, fontFamily: font.bold, fontSize: 13, textAlign: 'center', lineHeight: 19, marginBottom: 6 },
});
