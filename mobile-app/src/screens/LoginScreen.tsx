import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { supabase } from '../lib/supabase';

export function LoginScreen() {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const isEmail = account.includes('@');

  async function signIn() {
    if (!account.trim() || !password) {
      Alert.alert('请填写账号和密码');
      return;
    }
    setLoading(true);
    const { error } = isEmail
      ? await supabase.auth.signInWithPassword({ email: account.trim(), password })
      : await supabase.auth.signInWithPassword({ phone: account.trim(), password });
    setLoading(false);
    if (error) Alert.alert('登录失败', error.message);
  }

  async function signUp() {
    if (!account.trim() || !password) {
      Alert.alert('请填写账号和密码');
      return;
    }
    setLoading(true);
    const { error } = isEmail
      ? await supabase.auth.signUp({ email: account.trim(), password })
      : await supabase.auth.signUp({ phone: account.trim(), password });
    setLoading(false);
    Alert.alert(error ? '注册失败' : '注册成功', error?.message ?? '如项目开启邮箱/短信验证，请先完成验证后再登录。');
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>商户登录</Text>
        <TextInput style={styles.input} placeholder="手机号或邮箱" autoCapitalize="none" keyboardType="email-address" value={account} onChangeText={setAccount} />
        <TextInput style={styles.input} placeholder="密码" secureTextEntry value={password} onChangeText={setPassword} />
        <Pressable style={styles.primaryButton} onPress={signIn} disabled={loading}>
          <Text style={styles.primaryText}>{loading ? '处理中...' : '登录'}</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={signUp} disabled={loading}>
          <Text style={styles.secondaryText}>新商户注册</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f6f7fb' },
  card: { gap: 14, borderRadius: 20, backgroundColor: '#fff', padding: 24, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 16, elevation: 3 },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#d8dbe3', borderRadius: 12, padding: 14, fontSize: 16 },
  primaryButton: { alignItems: 'center', backgroundColor: '#2563eb', borderRadius: 12, padding: 15 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryButton: { alignItems: 'center', padding: 12 },
  secondaryText: { color: '#2563eb', fontSize: 15, fontWeight: '600' },
});
