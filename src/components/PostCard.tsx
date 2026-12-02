import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Post } from '@/models/Post';

interface PostCardProps {
  post: Post;
  onPress?: () => void;
}

export default function PostCard({ post, onPress }: PostCardProps) {
  const [liked, setLiked] = useState(false);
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
    </View>
  );

  return (
    <View>
      {onPress ? (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Abrir nota de ${post.author}: ${post.title}`}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      >
        {content}
      </Pressable>
      ) : content}
      <Pressable
        onPress={() => setLiked((current) => !current)}
        accessibilityRole="button"
        accessibilityLabel={liked ? 'Descurtir nota' : 'Curtir nota'}
        accessibilityState={{ selected: liked }}
        style={({ pressed }) => [styles.likeButton, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={24} color={liked ? '#f4772e' : '#aaaaaa'} />
        <Text style={styles.likes}>{post.likes + (liked ? 1 : 0)} curtidas</Text>
      </Pressable>
    </View>
  );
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
  likeButton: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingHorizontal: 20, paddingBottom: 16, minHeight: 44 },
  likes: { color: '#aaaaaa', fontSize: 14 },
});
