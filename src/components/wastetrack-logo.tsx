import { StyleSheet, Text, View } from 'react-native';

type Props = {
  compact?: boolean;
};

export function WasteTrackLogo({ compact = false }: Props) {
  return (
    <View style={[styles.container, compact && styles.compact]}>
      <View style={[styles.mark, compact && styles.markCompact]}>
        <Text style={[styles.markText, compact && styles.markTextCompact]}>
          W
        </Text>
      </View>
      <View>
        <Text style={[styles.title, compact && styles.titleCompact]}>
          WasteTrack
        </Text>
        {!compact && (
          <Text style={styles.slogan}>Monitor, Report, Take Action.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 14,
  },
  compact: {
    flexDirection: 'row',
  },
  mark: {
    width: 86,
    height: 86,
    borderRadius: 28,
    backgroundColor: '#16A34A',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#14532D',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  markCompact: {
    width: 42,
    height: 42,
    borderRadius: 14,
  },
  markText: {
    color: '#FFFFFF',
    fontSize: 46,
    fontWeight: '800',
  },
  markTextCompact: {
    fontSize: 24,
  },
  title: {
    color: '#14532D',
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
  titleCompact: {
    fontSize: 22,
    textAlign: 'left',
  },
  slogan: {
    color: '#4D7C61',
    marginTop: 4,
    fontSize: 14,
    textAlign: 'center',
  },
});
