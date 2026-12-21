import { StyleSheet, Text, View } from 'react-native';

type Props = {
  latitude: number;
  longitude: number;
};

export function ReportMiniMap({ latitude, longitude }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Koordinat: {latitude.toFixed(6)}, {longitude.toFixed(6)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#DCFCE7',
    borderRadius: 18,
    padding: 16,
    marginTop: 20,
  },
  text: {
    color: '#166534',
    fontWeight: '600',
  },
});
