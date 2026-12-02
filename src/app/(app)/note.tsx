import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import PostCard from '@/components/PostCard';
import BottomNavigation from '@/components/BottomNavigation';
import { useAuth } from '@/contexts/auth-context';
import { posts } from '@/data/posts';
import type { Post } from '@/models/Post';

export default function NoteScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const post = posts.find((item) => item.id === id);

  return post ? <NoteDetail key={post.id} post={post} /> : (
    <Text style={styles.error}>Nota não encontrada.</Text>
  );
}

function NoteDetail({ post }: { post: Post }) {
  const { usuario } = useAuth();

  const [text, setText] = useState('');
  const [comments, setComments] = useState<string[]>([]);

  function sendComment() {
    const comment = text.trim();
    if (!comment) return;
    setComments((current) => [...current, comment]);
    setText('');
    Keyboard.dismiss();
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <PostCard post={post} />
        <View style={styles.comments}>
          <Text style={styles.heading}>Comentários ({comments.length})</Text>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Deixe um comentário..."
            placeholderTextColor="#888888"
            accessibilityLabel="Comentário"
            multiline
            style={styles.input}
          />
          <Pressable
            onPress={sendComment}
            disabled={!text.trim()}
            accessibilityRole="button"
            accessibilityState={{ disabled: !text.trim() }}
            style={({ pressed }) => [styles.sendButton, (!text.trim() || pressed) && styles.dimmed]}
          >
            <Text style={styles.sendLabel}>Enviar comentário</Text>
          </Pressable>
          {comments.length === 0 && <Text style={styles.empty}>Seja o primeiro a comentar.</Text>}
          {comments.map((comment, index) => (
            <View key={index} style={styles.comment}>
              <Text style={styles.author}>{usuario?.nome ?? 'Você'}</Text>
              <Text style={styles.commentText}>{comment}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <BottomNavigation />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { paddingBottom: 32 },
  comments: { padding: 20, gap: 16, borderTopWidth: 1, borderTopColor: '#292a2b' },
  heading: { color: '#eeeeee', fontSize: 18, fontWeight: '600' },
  input: { color: '#eeeeee', backgroundColor: '#242526', borderWidth: 1, borderColor: '#393a3b', borderRadius: 8, padding: 14, minHeight: 100, textAlignVertical: 'top', fontSize: 16 },
  sendButton: { backgroundColor: '#f4772e', borderRadius: 8, padding: 14, alignItems: 'center' },
  sendLabel: { color: '#161718', fontSize: 16, fontWeight: '600' },
  dimmed: { opacity: 0.5 },
  empty: { color: '#aaaaaa', fontSize: 14 },
  comment: { borderTopWidth: 1, borderTopColor: '#292a2b', paddingTop: 16, gap: 6 },
  author: { color: '#eeeeee', fontWeight: '600', fontSize: 15 },
  commentText: { color: '#dddddd', fontSize: 16, lineHeight: 24 },
  error: { color: '#eeeeee', fontSize: 18, padding: 20 },
});
