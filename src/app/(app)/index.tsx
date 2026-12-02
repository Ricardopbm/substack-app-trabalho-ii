import { router } from 'expo-router';
import { Button, FlatList, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/contexts/auth-context';
import { MenuLink } from '@/components/menu-link';
import PostCard from '@/components/PostCard';
import BottomNavigation from '@/components/BottomNavigation';
import { posts } from '@/data/posts';

export default function FeedScreen() {
  const { usuario } = useAuth();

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
            <Text style={styles.greeting}>Olá, {usuario?.nome}</Text>
            <MenuLink href="/anotacoes" icon="create-outline" title="Minhas anotações" description="Suas anotações no servidor." />
            <MenuLink href="/perfil" icon="person-outline" title="Perfil" description="Confira sua sessão ou saia da conta." />
            {(usuario?.papel === 'moderador' || usuario?.papel === 'admin') && (
              <MenuLink href="/moderacao" icon="clipboard-outline" title="Moderação" description="Anotações de todos os usuários." />
            )}
            {usuario?.papel === 'admin' && (
              <MenuLink href="/admin" icon="shield-checkmark-outline" title="Administração" description="Usuários cadastrados." />
            )}
            <Text style={styles.caption}>Feed de exemplo • dados locais do Trabalho I</Text>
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
  header: { padding: 20, gap: 16 },
  greeting: { color: '#eeeeee', fontSize: 24, fontWeight: 'bold' },
  caption: { color: '#aaaaaa', fontSize: 14 },
  separator: { height: 4, backgroundColor: '#242526' },
  list: { paddingBottom: 32 },
});
