import MapView, { Marker } from 'react-native-maps';
import { StyleSheet } from 'react-native';

type Props = {
  latitude: number;
  longitude: number;
};

export function ReportMiniMap({ latitude, longitude }: Props) {
  return (
    <MapView
      style={styles.map}
      scrollEnabled={false}
      initialRegion={{
        latitude,
        longitude,
        latitudeDelta: 0.04,
        longitudeDelta: 0.04,
      }}
    >
      <Marker
        coordinate={{ latitude, longitude }}
        pinColor="#16A34A"
      />
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    height: 220,
    borderRadius: 18,
    marginTop: 20,
  },
});
