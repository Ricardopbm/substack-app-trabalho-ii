import { StyleSheet, Text, TextInput, View } from 'react-native';

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  multiline?: boolean;
}

export default function FormField({
  label, value, onChangeText, placeholder, multiline = false,
}: FormFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#888888"
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  label: { color: '#eeeeee', fontSize: 16, fontWeight: 'bold' },
  input: {
    backgroundColor: '#242526',
    color: '#eeeeee',
    borderRadius: 8,
    padding: 14,
    fontSize: 17,
    minHeight: 50,
  },
  multiline: { minHeight: 180, textAlignVertical: 'top' },
});
