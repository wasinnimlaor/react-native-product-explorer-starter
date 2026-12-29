import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { HomeTabParams, RootStackParams } from './src/navigation/types';
import ProductsScreen from './src/screens/ProductsScreen';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1 },
  },
});

const Stack = createNativeStackNavigator<RootStackParams>();
const Tabs = createBottomTabNavigator<HomeTabParams>();

function Placeholder({ title }: { title: string }) {
  return <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
    <Text>Implement this screen as part of the assignment.</Text>
  </View>;
}
function FavoritesScreen() { return <Placeholder title="Favorites" />; }
function ProductDetailScreen() { return <Placeholder title="Product Detail" />; }
function HomeTabs() {
  return <Tabs.Navigator screenOptions={{ headerShown: false }}>
    <Tabs.Screen name="Products" component={ProductsScreen} />
    <Tabs.Screen name="Favorites" component={FavoritesScreen} />
  </Tabs.Navigator>;
}
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Home" component={HomeTabs} options={{ headerShown: false }} />
          <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Product Detail' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </QueryClientProvider>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 12 },
  title: { fontSize: 24, fontWeight: 'bold' },
});
