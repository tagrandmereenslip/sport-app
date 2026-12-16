import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { BarChart } from '../components/BarChart';
import { Button3D } from '../components/Button3D';
import { BoltIcon, ChevronIcon, FlameIcon } from '../components/Icons';
import { ProgressRing } from '../components/ProgressRing';
import { Tile } from '../components/Tile';
import { dateKey, formatDate, maxXp, programById } from '../data';
import { lastWeeks } from '../logic';
import { useApp } from '../store';
import { colors, font } from '../theme';

export default function HomeScreen() {
  const router = useRouter();
  const {
    data,
    level,
    monthDone,
    program,
    settings,
    streak,
    totalSessions,
    weekDone,
    xp,
  } = useApp();

  const goal = settings.weeklyGoal;
  const remaining = Math.max(0, goal - weekDone);
  const weeklyChart = useMemo(
    () =>
      lastWeeks(data, dateKey(), 6).map((week) => ({
        label: formatDate(week.key).slice(0, 5),
        value: week.value,
      })),
    [data],
  );

  const recentSessions = data.history.slice(-3).reverse();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View>
            <Text style={styles.brand}>SPORT APP</Text>
            <Text style={styles.greeting}>Salut, {settings.username} 👋</Text>
          </View>
          <View style={styles.levelPill}>
            <Text style={styles.levelText}>NIVEAU {level}</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <Tile style={styles.statTile}>
            <View style={styles.statIconRow}>
              <FlameIcon size={20} color={colors.orange} />
              <Text style={styles.statValue}>{streak}</Text>
            </View>
            <Text style={styles.statLabel}>Série actuelle</Text>
          </Tile>
          <Tile style={styles.statTile}>
            <View style={styles.statIconRow}>
              <BoltIcon size={19} color={colors.blue} />
              <Text style={styles.statValue}>{xp}</Text>
            </View>
            <Text style={styles.statLabel}>XP total</Text>
          </Tile>
          <Tile style={styles.statTile}>
            <Text style={styles.statValue}>{totalSessions}</Text>
            <Text style={styles.statLabel}>Séances</Text>
          </Tile>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Séance du jour</Text>
          <Text style={styles.eyebrow}>À TON RYTHME</Text>
        </View>

        <Tile style={styles.dailyTile}>
          <View style={styles.dailyTop}>
            <View style={styles.typePill}>
              <Text style={styles.typeText}>{program.type.toUpperCase()}</Text>
            </View>
            <Text style={styles.xpHint}>Jusqu'à +{maxXp(program)} XP</Text>
          </View>
          <Text style={styles.dailyTitle}>
            {program.title.replace('\n', ' ')}
          </Text>
          <Text style={styles.dailyMeta}>
            {program.minutes} min · {program.exercises.length} exercices
          </Text>
          <View style={styles.muscleList}>
            {program.muscles.map((muscle) => (
              <View key={muscle} style={styles.muscleChip}>
                <Text style={styles.muscleText}>{muscle}</Text>
              </View>
            ))}
          </View>
          <Button3D
            label="Voir la séance"
            bg={colors.green}
            bgDark={colors.greenDark}
            textColor={colors.greenText}
            onPress={() => router.push('/session')}
          />
        </Tile>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Objectif de la semaine</Text>
          <Text style={styles.eyebrow}>LUNDI → DIMANCHE</Text>
        </View>

        <Tile style={styles.weekTile}>
          <ProgressRing value={Math.min(weekDone, goal)} total={goal} size={88} />
          <View style={styles.weekCopy}>
            <Text style={styles.weekTitle}>
              {remaining === 0 ? 'Objectif atteint !' : `${remaining} séance${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''}`}
            </Text>
            <Text style={styles.weekDescription}>
              {weekDone} sur {goal} séances cette semaine
            </Text>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min(100, (weekDone / goal) * 100)}%` },
                ]}
              />
            </View>
          </View>
        </Tile>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Ton activité</Text>
          <Text style={styles.eyebrow}>6 DERNIÈRES SEMAINES</Text>
        </View>
        <Tile style={styles.chartTile}>
          <BarChart data={weeklyChart} height={92} />
          <Text style={styles.chartCaption}>
            {monthDone} séance{monthDone > 1 ? 's' : ''} ce mois-ci
          </Text>
        </Tile>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Dernières séances</Text>
          <Text style={styles.eyebrow}>{totalSessions} AU TOTAL</Text>
        </View>

        {recentSessions.length === 0 ? (
          <Tile style={styles.emptyTile}>
            <Text style={styles.emptyTitle}>Ton historique commence ici</Text>
            <Text style={styles.emptyText}>
              Termine une séance pour voir apparaître tes progrès.
            </Text>
          </Tile>
        ) : (
          recentSessions.map((item) => {
            const previousProgram = programById(item.programId);
            return (
              <Tile key={item.id} style={styles.historyTile}>
                <View style={styles.historyCopy}>
                  <Text style={styles.historyTitle}>
                    {previousProgram?.title.split('\n')[0] ?? 'Séance'}
                  </Text>
                  <Text style={styles.historyMeta}>
                    {formatDate(item.date)} · {item.done.length}/{item.total} exercices
                  </Text>
                </View>
                <Text style={styles.historyXp}>+{item.xp} XP</Text>
              </Tile>
            );
          })
        )}

        <Pressable
          onPress={() => router.push('/challenge')}
          accessibilityRole="button"
          style={styles.challengeLink}
        >
          <Text style={styles.challengeLinkText}>Voir le défi du jour</Text>
          <ChevronIcon color={colors.blue} size={18} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 18, paddingBottom: 36, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  brand: { color: colors.green, fontFamily: font.black, fontSize: 12, letterSpacing: 2 },
  greeting: { color: colors.title, fontFamily: font.black, fontSize: 25, marginTop: 2 },
  levelPill: { backgroundColor: colors.chip, borderColor: colors.border, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  levelText: { color: colors.blue, fontFamily: font.black, fontSize: 11, letterSpacing: 0.6 },
  statsRow: { flexDirection: 'row', gap: 9 },
  statTile: { flex: 1, minWidth: 0, padding: 12, gap: 5 },
  statIconRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statValue: { color: colors.title, fontFamily: font.black, fontSize: 21 },
  statLabel: { color: colors.muted, fontFamily: font.xbold, fontSize: 11 },
  sectionHeading: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 7 },
  sectionTitle: { color: colors.title, fontFamily: font.black, fontSize: 18 },
  eyebrow: { color: colors.muted, fontFamily: font.xbold, fontSize: 9, letterSpacing: 0.8 },
  dailyTile: { padding: 16, gap: 11 },
  dailyTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  typePill: { backgroundColor: colors.chip, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  typeText: { color: colors.blue, fontFamily: font.black, fontSize: 10, letterSpacing: 0.8 },
  xpHint: { color: colors.green, fontFamily: font.black, fontSize: 12 },
  dailyTitle: { color: colors.title, fontFamily: font.black, fontSize: 25, lineHeight: 30 },
  dailyMeta: { color: colors.muted, fontFamily: font.xbold, fontSize: 13 },
  muscleList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 3 },
  muscleChip: { backgroundColor: colors.chip, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 6 },
  muscleText: { color: colors.text, fontFamily: font.bold, fontSize: 11 },
  weekTile: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 15 },
  weekCopy: { flex: 1, gap: 5 },
  weekTitle: { color: colors.title, fontFamily: font.black, fontSize: 17 },
  weekDescription: { color: colors.muted, fontFamily: font.bold, fontSize: 12 },
  progressTrack: { height: 8, backgroundColor: colors.track, borderRadius: 999, overflow: 'hidden', marginTop: 4 },
  progressFill: { height: '100%', backgroundColor: colors.green, borderRadius: 999 },
  chartTile: { padding: 15, gap: 8 },
  chartCaption: { color: colors.muted, fontFamily: font.bold, fontSize: 11, textAlign: 'right' },
  emptyTile: { padding: 18, gap: 5 },
  emptyTitle: { color: colors.title, fontFamily: font.black, fontSize: 15 },
  emptyText: { color: colors.muted, fontFamily: font.bold, fontSize: 12 },
  historyTile: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 13 },
  historyCopy: { flex: 1, gap: 3 },
  historyTitle: { color: colors.title, fontFamily: font.black, fontSize: 14 },
  historyMeta: { color: colors.muted, fontFamily: font.bold, fontSize: 11 },
  historyXp: { color: colors.blue, fontFamily: font.black, fontSize: 14 },
  challengeLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 10 },
  challengeLinkText: { color: colors.blue, fontFamily: font.xbold, fontSize: 13 },
});
