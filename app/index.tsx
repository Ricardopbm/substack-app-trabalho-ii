import { router } from 'expo-router';
import { Button, FlatList, StyleSheet, View } from 'react-native';
import PostCard from '../component/PostCard';
import BottomNavigation from '../component/BottomNavigation';
import { posts } from '../data/posts';

export default function FeedScreen() {
  return (
    <View style={styles.container}>
      <FlatList
        style={styles.feed}
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostCard post={item} onPress={() =>
            router.push({ pathname: '/note', params: { id: item.id } })
          } />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Button title="Criar nota" color="#f4772e" onPress={() => router.push('/create')} />
          </View>
        }
        contentContainerStyle={styles.list}
      />
      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  feed: { flex: 1 },
  header: { padding: 20 },
  separator: { height: 4, backgroundColor: '#242526' },
  list: { paddingBottom: 32 },
});
