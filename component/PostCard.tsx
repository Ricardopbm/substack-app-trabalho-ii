import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Post } from '../type/Post';

interface PostCardProps {
  post: Post;
  onPress?: () => void;
}

export default function PostCard({ post, onPress }: PostCardProps) {
  const initials = post.author.trim().split(/\s+/)
    .slice(0, 2).map((name) => name.charAt(0)).join('').toUpperCase();

  const content = (
    <View style={styles.card}>
      <View style={styles.authorHeader}>
        <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text style={styles.initials}>{initials}</Text>
        </View>
        <View style={styles.authorInfo}>
          <Text style={styles.author}>{post.author}</Text>
          <Text style={styles.time}>{post.createdAt}</Text>
        </View>
      </View>
      <Text style={styles.title}>{post.title}</Text>
      <Text style={styles.content}>{post.content}</Text>
      <Text style={styles.likes}>{post.likes} curtidas</Text>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Abrir nota de ${post.author}: ${post.title}`}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  card: { padding: 20, gap: 10 },
  authorHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#f4772e', alignItems: 'center', justifyContent: 'center',
  },
  initials: { color: '#161718', fontSize: 17, fontWeight: 'bold' },
  authorInfo: { flex: 1, gap: 4 },
  author: { color: '#eeeeee', fontSize: 18, fontWeight: 'bold' },
  time: { color: '#888888', fontSize: 13 },
  title: { color: '#eeeeee', fontSize: 18, fontWeight: 'bold', lineHeight: 25 },
  content: { color: '#dddddd', fontSize: 17, lineHeight: 25 },
  likes: { color: '#888888', fontSize: 14, marginTop: 8 },
});
