import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Fiz apenas como complemento vissual, porque queria mais parecido com o aplicativo original.
export default function BottomNavigation() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.item}>
        <Ionicons name="home" size={26} color="#eeeeee" />
        <Text style={[styles.label, styles.active]}>Início</Text>
      </View>
      <View style={styles.item}>
        <Ionicons name="book-outline" size={26} color="#aaaaaa" />
        <Text style={styles.label}>Ler</Text>
      </View>
      <View style={styles.item}>
        <Ionicons name="headset-outline" size={26} color="#aaaaaa" />
        <Text style={styles.label}>Podcasts</Text>
      </View>
      <View style={styles.item}>
        <Ionicons name="chatbubble-outline" size={26} color="#aaaaaa" />
        <Text style={styles.label}>Chat</Text>
      </View>
      <View style={styles.item}>
        <Ionicons name="notifications-outline" size={26} color="#aaaaaa" />
        <Text style={styles.label}>Atividade</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row', backgroundColor: '#161718',
    borderTopWidth: 1, borderTopColor: '#292a2b', paddingTop: 12,
  },
  item: { flex: 1, alignItems: 'center', gap: 6 },
  label: { color: '#aaaaaa', fontSize: 12 },
  active: { color: '#eeeeee', fontWeight: 'bold' },
});
