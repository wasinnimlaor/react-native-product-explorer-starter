import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ProductsIcon from './src/assets/products-icon.svg';
import StarIcon from './src/components/StarIcon';
import { FavoritesProvider } from './src/favorites/FavoritesContext';
import { HomeTabParams, RootStackParams } from './src/navigation/types';
import FavoritesScreen from './src/screens/FavoritesScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import { colors } from './src/theme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1 },
  },
});

const Stack = createNativeStackNavigator<RootStackParams>();
const Tabs = createBottomTabNavigator<HomeTabParams>();

const headerOptions = {
  headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.accent,
  headerTitleStyle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
  },
  headerShadowVisible: false,
};

function HomeTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        ...headerOptions,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          minHeight: 56,
        },
        tabBarItemStyle: { minHeight: 48, paddingTop: 4 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        component={ProductsScreen}
        name="Products"
        options={{
          title: 'Products',
          tabBarLabel: 'Products',
          tabBarIcon: ({ color, size }) => (
            <ProductsIcon fill={color} height={size} width={size} />
          ),
        }}
      />
      <Tabs.Screen
        component={FavoritesScreen}
        name="Favorites"
        options={{
          title: 'Favorites',
          tabBarLabel: 'Favorites',
          tabBarIcon: ({ color, size }) => <StarIcon color={color} filled size={size} />,
        }}
      />
    </Tabs.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <FavoritesProvider>
          <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                ...headerOptions,
                contentStyle: { backgroundColor: colors.background },
              }}
            >
              <Stack.Screen name="Home" component={HomeTabs} options={{ headerShown: false }} />
              <Stack.Screen
                name="ProductDetail"
                component={ProductDetailScreen}
                options={{ title: 'Product Detail' }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </FavoritesProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
