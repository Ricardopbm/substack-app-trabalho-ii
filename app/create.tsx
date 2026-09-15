import { useState } from 'react';
import { Alert, Button, Keyboard, ScrollView, StyleSheet } from 'react-native';
import FormField from '../component/FormField';

export default function CreateScreen() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [author, setAuthor] = useState('');

  function publishNote() {
    Keyboard.dismiss();
    Alert.alert('Nota publicada', 'Publicação simulada com sucesso.');
    setTitle('');
    setContent('');
    setAuthor('');
  }

  return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        <FormField label="Título" value={title} onChangeText={setTitle} placeholder="Dê um título à sua nota" />
        <FormField label="Conteúdo" value={content} onChangeText={setContent} placeholder="Escreva algo..." multiline />
        <FormField label="Autor" value={author} onChangeText={setAuthor} placeholder="Seu nome" />
        <Button title="Publicar" color="#f4772e" onPress={publishNote} />
      </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  container: { padding: 24, gap: 24, paddingBottom: 48 },
});
