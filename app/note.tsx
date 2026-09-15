import { router, useLocalSearchParams } from 'expo-router';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import PostCard from '../component/PostCard';
import BottomNavigation from '../component/BottomNavigation';
import { posts } from '../data/posts';

export default function NoteScreen() {
  
  const { id } = useLocalSearchParams<{ id?: string }>();
  const post = posts.find((item) => item.id === id);

  return (
    <View style={styles.screen}>
    <ScrollView contentContainerStyle={styles.container}>
      {post ? <PostCard post={post} /> : <Text style={styles.error}>Nota não encontrada.</Text>}
      <View style={styles.actions}>
        <Button title="Criar nota" color="#f4772e" onPress={() => router.push('/create')} />
      </View>
    </ScrollView>
    <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { paddingBottom: 32 },
  actions: { padding: 20 },
  error: { color: '#eeeeee', fontSize: 18, padding: 20 },
});
