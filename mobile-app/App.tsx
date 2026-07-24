import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { Session } from '@supabase/supabase-js';
import { StatusBar } from 'expo-status-bar';
import { LoginScreen } from './src/screens/LoginScreen';
import { CustomerListScreen } from './src/screens/CustomerListScreen';
import { CreateCustomerScreen } from './src/screens/CreateCustomerScreen';
import { supabase } from './src/lib/supabase';

export type RootStackParamList = {
  Customers: undefined;
  CreateCustomer: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Customers"
        component={CustomerListScreen}
        options={{
          title: 'AI Customer CRM',
          headerRight: () => (
            <Pressable onPress={() => supabase.auth.signOut()}>
              <Text style={styles.logout}>退出</Text>
            </Pressable>
          ),
        }}
      />
      <Stack.Screen name="CreateCustomer" component={CreateCustomerScreen} options={{ title: '创建客户' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => listener.subscription.unsubscribe();
  }, []);

  if (!ready) {
    return <View style={styles.loading}><ActivityIndicator size="large" /></View>;
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      {session ? <AppStack /> : <LoginScreen />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  logout: { color: '#dc2626', fontWeight: '700' },
});
