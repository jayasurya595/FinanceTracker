import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from "./screens/HomeScreen"
import AddExpenseScreen from "./screens/AddExpenseScreen"
import SettingScreen from "./screens/SettingsScreen"
const BottomTab = createBottomTabNavigator();
export default function App() {
  return (
    <NavigationContainer>   
      <BottomTab.Navigator>   
        <BottomTab.Screen name="Home" component={HomeScreen} />
        <BottomTab.Screen name="Add Expense" component={AddExpenseScreen} />
        <BottomTab.Screen name="Settings" component={SettingScreen} />
      </BottomTab.Navigator>
    </NavigationContainer>

  );
}


